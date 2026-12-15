# 海恩学堂 · Cloudflare D1 免费数据库 + 小程序基础 API 框架

本目录基于 **Cloudflare Workers + Cloudflare D1（Serverless SQLite）** 构建，完全运行在 Cloudflare 免费套餐内，同时为 **海恩学堂 Web 官网** 和 **后续微信小程序** 提供统一的数据与接口底座。

## 为什么选 Cloudflare D1 + Workers？

- **免费额度极高**（Free 套餐无需绑定高额按量付费）：
  - **D1 数据库**：5 GB 存储、每天 500 万次行读取、每天 10 万次行写入
  - **Workers 接口**：每天 10 万次请求、自带 HTTPS
- **标准 SQLite**：结构清晰，未来随时可导出迁移，非常适合教培课程、预约、学员档案与课时管理。
- **一套接口双端复用**：官网预约表单与微信小程序直接复用同一套 REST API。

---

## 数据表设计（`migrations/0001_init.sql`）

| 表名 | 用途 | 适用端 |
| --- | --- | --- |
| `courses` | 双语课程体系（适龄、课时、价格、封面） | 官网 + 小程序 |
| `teachers` | 双语师资团队与教学标签 | 官网 + 小程序 |
| `articles` | 育儿资讯与校园活动预告 | 官网 + 小程序 |
| `bookings` | 免费体验课预约记录（区分 `web` / `miniprogram` 来源与跟进状态） | 官网 + 小程序 + 教务 |
| `mp_users` | 微信小程序家长/孩子档案（`openid`、`phone`、`child_name`、`child_age`） | 小程序 |
| `enrollments` | 学员已报课程与剩余课时记录（预留给后续小程序“我的课程”） | 小程序 + 教务 |

---

## 5 分钟免费部署步骤

### 1. 安装依赖并登录 Cloudflare

```bash
cd cloudflare-api
npm install
npx wrangler login
```

### 2. 创建免费 D1 数据库

```bash
npm run db:create
```

命令执行后会输出类似如下的 `database_id`：

```toml
database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

将其填入 `cloudflare-api/wrangler.toml` 中的 `database_id` 字段。

### 3. 初始化表结构与种子数据

本地调试库初始化：

```bash
npm run db:init:local
npm run db:seed:local
npm run dev
```

线上 Cloudflare D1 数据库初始化：

```bash
npm run db:init:remote
npm run db:seed:remote
```

### 4. 配置安全密钥并部署上线

```bash
# 设置 JWT 签名密钥（随便生成一串 32 位以上随机字符）
npx wrangler secret put JWT_SECRET

# 设置教务管理端访问令牌（用于查看/更新预约状态）
npx wrangler secret put ADMIN_TOKEN

# 后续开发微信小程序时再注入 AppSecret，并把 wrangler.toml 中 DEV_AUTH_BYPASS 改为 "false"
# npx wrangler secret put WECHAT_APPSECRET

npm run deploy
```

部署完成后会得到一个 HTTPS 地址（例如 `https://hienedu-api.<你的子域>.workers.dev`），访问 `/api/health` 返回 `"db": "connected"` 即表示成功。

---

## 对接 Web 官网预约表单

在仓库根目录（与前端 `package.json` 同级）新建 `.env` 文件：

```env
VITE_API_BASE=https://hienedu-api.<你的子域>.workers.dev
```

重启或重新打包前端后，官网 `/booking` 页面的预约表单就会自动把数据写入 Cloudflare D1 的 `bookings` 表。

---

## 后续微信小程序对接清单

1. **绑定自定义域名（重要）**：微信小程序要求 `wx.request` 域名已备案且支持 HTTPS，建议在 Cloudflare Workers 的 `Triggers -> Custom Domains` 中绑定你自己的子域名（如 `api.hien-edu.online`），并在微信公众平台配置为 `request 合法域名`。
2. **微信登录流程示例**：

```js
// 小程序端登录并获取 JWT
wx.login({
  success({ code }) {
    wx.request({
      url: 'https://api.hien-edu.online/api/mp/login',
      method: 'POST',
      data: { code },
      success(res) {
        if (res.data.ok) {
          wx.setStorageSync('hien_token', res.data.data.token)
        }
      },
    })
  },
})
```

3. **已预留的核心接口一览**：
   - `GET /api/health` — 健康检查与 D1 连通性检测
   - `GET /api/courses` / `GET /api/courses/:slug` — 课程列表与详情
   - `GET /api/teachers` — 师资列表
   - `GET /api/articles` — 育儿资讯与活动
   - `POST /api/bookings` — 提交体验预约（支持携带小程序 Bearer Token 自动关联家长账号）
   - `POST /api/mp/login` — 小程序 `wx.login` 换取 JWT
   - `GET /api/mp/me` & `PUT /api/mp/me` — 家长与孩子档案读写
   - `GET /api/mp/bookings` — 小程序端“我的预约记录”
   - `GET /api/mp/enrollments` — 小程序端“我的课程与剩余课时”
   - `GET /api/admin/bookings` & `PATCH /api/admin/bookings/:id` — 教务端查看与标记跟进状态
