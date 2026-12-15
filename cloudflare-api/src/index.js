/** 海恩学堂 HiEn · Cloudflare Workers + D1 API（零外部依赖，Web & 小程序共用） */

const VALID_STATUS = new Set(['pending', 'confirmed', 'completed', 'cancelled'])
const enc = new TextEncoder()
const dec = new TextDecoder()

const b64uEnc = (v) =>
  btoa(String.fromCharCode(...(v instanceof Uint8Array ? v : enc.encode(v))))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

const b64uDec = (s) =>
  Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0))

const jwtKey = (secret, usage) =>
  crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [usage])

async function signJwt(payload, secret, ttl = 604800) {
  const now = Math.floor(Date.now() / 1000)
  const data = `${b64uEnc('{"alg":"HS256","typ":"JWT"}')}.${b64uEnc(JSON.stringify({ ...payload, iat: now, exp: now + ttl }))}`
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', await jwtKey(secret, 'sign'), enc.encode(data)))
  return `${data}.${b64uEnc(sig)}`
}

async function verifyJwt(token, secret) {
  const [h, b, s] = (token || '').split('.')
  if (!s) return null
  if (!(await crypto.subtle.verify('HMAC', await jwtKey(secret, 'verify'), b64uDec(s), enc.encode(`${h}.${b}`)))) return null
  const p = JSON.parse(dec.decode(b64uDec(b)))
  return p.exp && p.exp < Math.floor(Date.now() / 1000) ? null : p
}

const getBearer = (req) => ((req.headers.get('Authorization') || '').match(/^Bearer\s+(.+)$/)?.[1] || '').trim()
const parseJson = (s, fb = []) => { try { return JSON.parse(s) } catch { return fb } }
const pickUser = ({ id, nickname, avatar_url, phone, child_name, child_age }) => ({ id, nickname, avatar_url, phone, child_name, child_age })

function cors(req, env) {
  const origin = req.headers.get('Origin') || '*'
  const allowed = (env.ALLOWED_ORIGINS || '*').trim()
  const list = allowed.split(',').map((s) => s.trim())
  return {
    'Access-Control-Allow-Origin': allowed === '*' ? '*' : list.includes(origin) ? origin : list[0] || '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
  }
}

export default {
  async fetch(req, env) {
    const headers = cors(req, env)
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers })

    const ok = (data, status = 200) =>
      new Response(JSON.stringify({ ok: true, data }), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers } })
    const fail = (error, status = 400, code) =>
      new Response(JSON.stringify({ ok: false, ...(code && { code }), error }), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers } })

    const secret = env.JWT_SECRET || 'hienedu-dev-secret-change-me'
    const getMpUser = async () => {
      const claims = await verifyJwt(getBearer(req), secret)
      return claims?.uid ? env.DB.prepare('SELECT * FROM mp_users WHERE id = ?').bind(claims.uid).first() : null
    }

    const url = new URL(req.url)
    const path = url.pathname.replace(/\/+$/, '') || '/'
    const { method } = req

    try {
      if (path === '/api/health' && method === 'GET') {
        const row = await env.DB.prepare('SELECT COUNT(*) AS courses_count FROM courses').first()
        return ok({ service: 'hienedu-api', db: 'connected', courses_count: row?.courses_count ?? 0, time: new Date().toISOString() })
      }

      if (path === '/api/courses' && method === 'GET') {
        const cat = url.searchParams.get('category')
        const params = []
        let sql = "SELECT * FROM courses WHERE status = 'active'"
        if (cat && cat !== 'all') { sql += ' AND category = ?'; params.push(cat) }
        if (url.searchParams.get('featured') === '1') sql += ' AND is_featured = 1'
        const { results } = await env.DB.prepare(`${sql} ORDER BY sort_order ASC, id ASC`).bind(...params).all()
        return ok(results)
      }

      if (path.startsWith('/api/courses/') && method === 'GET') {
        const slug = decodeURIComponent(path.slice(13))
        const row = await env.DB.prepare("SELECT * FROM courses WHERE slug = ? AND status = 'active'").bind(slug).first()
        return row ? ok(row) : fail('课程不存在', 404)
      }

      if (path === '/api/teachers' && method === 'GET') {
        const { results } = await env.DB.prepare("SELECT * FROM teachers WHERE status = 'active' ORDER BY sort_order ASC, id ASC").all()
        return ok(results.map((t) => ({ ...t, tags_zh: parseJson(t.tags_zh_json), tags_ja: parseJson(t.tags_ja_json) })))
      }

      if (path === '/api/articles' && method === 'GET') {
        const cat = url.searchParams.get('category')
        const params = cat && cat !== 'all' ? [cat] : []
        const sql = `SELECT * FROM articles WHERE status = 'published'${params.length ? ' AND category = ?' : ''} ORDER BY published_at DESC, id DESC`
        const { results } = await env.DB.prepare(sql).bind(...params).all()
        return ok(results.map((a) => ({ ...a, content_zh: parseJson(a.content_zh_json), content_ja: parseJson(a.content_ja_json) })))
      }

      if (path === '/api/bookings' && method === 'POST') {
        const b = await req.json().catch(() => null)
        if (!b) return fail('请求体必须为 JSON', 400, 'BOOKING_INVALID_JSON')
        const [parentName, childName, phone] = [b.parent_name, b.child_name, b.phone].map((v) => String(v || '').trim())
        if (!parentName || !childName || phone.length < 7) return fail('请完整填写家长姓名、孩子姓名和有效联系电话', 400, 'BOOKING_INCOMPLETE')
        const mpUser = await getMpUser()
        const source = b.source === 'miniprogram' || mpUser ? 'miniprogram' : 'web'
        const age = b.child_age !== null && b.child_age !== undefined && b.child_age !== '' ? Number(b.child_age) : null
        const res = await env.DB.prepare(
          'INSERT INTO bookings (user_id, parent_name, child_name, child_age, phone, course_slug, preferred_date, note, source) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        ).bind(
          mpUser?.id ?? null, parentName.slice(0, 50), childName.slice(0, 50), Number.isFinite(age) ? age : null,
          phone.slice(0, 30), b.course_slug ? String(b.course_slug).slice(0, 64) : null,
          b.preferred_date ? String(b.preferred_date).slice(0, 20) : null, b.note ? String(b.note).slice(0, 500) : null, source,
        ).run()
        return ok({ id: res.meta?.last_row_id, status: 'pending', source }, 201)
      }

      if (path === '/api/mp/login' && method === 'POST') {
        const b = await req.json().catch(() => ({}))
        const code = String(b.code || '').trim()
        if (!code) return fail('缺少微信登录 code', 400)
        let openid = '', unionid = null
        if (env.WECHAT_APPID && env.WECHAT_APPSECRET) {
          const wx = await (await fetch(`https://api.weixin.qq.com/sns/jscode2session?appid=${encodeURIComponent(env.WECHAT_APPID)}&secret=${encodeURIComponent(env.WECHAT_APPSECRET)}&js_code=${encodeURIComponent(code)}&grant_type=authorization_code`)).json()
          if (!wx.openid) return fail(wx.errmsg || '微信登录校验失败', 401)
          openid = wx.openid; unionid = wx.unionid || null
        } else if (env.DEV_AUTH_BYPASS === 'true') {
          openid = `dev_openid_${code.slice(0, 32)}`
        } else {
          return fail('服务端未配置 WECHAT_APPID / WECHAT_APPSECRET', 500)
        }
        await env.DB.prepare(
          "INSERT INTO mp_users (openid, unionid, nickname, avatar_url) VALUES (?, ?, ?, ?) ON CONFLICT(openid) DO UPDATE SET unionid = COALESCE(excluded.unionid, mp_users.unionid), updated_at = datetime('now')",
        ).bind(openid, unionid, b.nickname || null, b.avatar_url || null).run()
        const user = await env.DB.prepare('SELECT * FROM mp_users WHERE openid = ?').bind(openid).first()
        return ok({ token: await signJwt({ uid: user.id, openid: user.openid }, secret), user: pickUser(user) })
      }

      if (path.startsWith('/api/mp/')) {
        const user = await getMpUser()
        if (!user) return fail('请先登录', 401)
        if (path === '/api/mp/me' && method === 'GET') return ok(pickUser(user))
        if (path === '/api/mp/me' && method === 'PUT') {
          const b = await req.json().catch(() => ({}))
          await env.DB.prepare(
            "UPDATE mp_users SET nickname = COALESCE(?, nickname), phone = COALESCE(?, phone), child_name = COALESCE(?, child_name), child_age = COALESCE(?, child_age), updated_at = datetime('now') WHERE id = ?",
          ).bind(b.nickname ?? null, b.phone ?? null, b.child_name ?? null, b.child_age !== undefined ? Number(b.child_age) : null, user.id).run()
          return ok(await env.DB.prepare('SELECT id, nickname, avatar_url, phone, child_name, child_age FROM mp_users WHERE id = ?').bind(user.id).first())
        }
        if (path === '/api/mp/bookings' && method === 'GET') {
          return ok((await env.DB.prepare('SELECT * FROM bookings WHERE user_id = ? ORDER BY created_at DESC LIMIT 50').bind(user.id).all()).results)
        }
        if (path === '/api/mp/enrollments' && method === 'GET') {
          return ok((await env.DB.prepare('SELECT e.*, c.title_zh, c.title_ja, c.cover_image FROM enrollments e LEFT JOIN courses c ON c.slug = e.course_slug WHERE e.user_id = ? ORDER BY e.enrolled_at DESC').bind(user.id).all()).results)
        }
      }

      if (path.startsWith('/api/admin/')) {
        if (!env.ADMIN_TOKEN || getBearer(req) !== env.ADMIN_TOKEN) return fail('无管理权限', 403)
        if (path === '/api/admin/bookings' && method === 'GET') {
          const st = url.searchParams.get('status')
          const params = st && VALID_STATUS.has(st) ? [st] : []
          return ok((await env.DB.prepare(`SELECT * FROM bookings${params.length ? ' WHERE status = ?' : ''} ORDER BY created_at DESC LIMIT 100`).bind(...params).all()).results)
        }
        if (path.startsWith('/api/admin/bookings/') && method === 'PATCH') {
          const id = Number(path.slice(20))
          const { status } = await req.json().catch(() => ({}))
          if (!Number.isInteger(id) || !VALID_STATUS.has(status)) return fail('参数无效', 400)
          await env.DB.prepare("UPDATE bookings SET status = ?, updated_at = datetime('now') WHERE id = ?").bind(status, id).run()
          return ok({ id, status })
        }
      }

      return fail('Not Found', 404)
    } catch (err) {
      return fail(err?.message || 'Internal Server Error', 500)
    }
  },
}
