import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import { ARTICLES_DATA, COURSES_DATA, TEACHERS_DATA, submitBookingToApi } from '../data/siteData.js'
import { AboutBlock, ArticleCard, ArticleModal, CourseCard, CtaSection, FeatureGrid, FilterTabs, PageHero, SectionHead, TeacherCard, TrustStrip } from '../components/Blocks.jsx'

const COURSE_TABS = [['all', 'courses.filter.all'], ['language', 'courses.filter.language'], ['art', 'courses.filter.art'], ['science', 'courses.filter.science'], ['music', 'courses.filter.music']]
const BLOG_TABS = [['all', 'blog.filter.all'], ['parenting', 'blog.filter.parenting'], ['event', 'blog.filter.event']]
const EMPTY_FORM = { parent_name: '', child_name: '', child_age: '', phone: '', course_slug: '', preferred_date: '', note: '' }
const hasCourse = (slug) => COURSES_DATA.some((c) => c.slug === slug)

export function Courses() {
  const [filter, setFilter] = useState('all')
  const list = filter === 'all' ? COURSES_DATA : COURSES_DATA.filter((c) => c.category === filter)
  return (
    <>
      <PageHero eyebrow="eyebrow.courses" title="page.courses.title" subtitle="courses.subtitle" />
      <section>
        <div className="container">
          <FilterTabs tabs={COURSE_TABS} value={filter} onChange={setFilter} />
          <div className="grid grid-3">{list.map((c) => <CourseCard key={c.slug} c={c} />)}</div>
        </div>
      </section>
      <CtaSection noTopPad />
    </>
  )
}

export function Teachers() {
  return (
    <>
      <PageHero eyebrow="eyebrow.teachers" title="nav.teachers" subtitle="teachers.page.subtitle" />
      <section>
        <div className="container">
          <div className="grid grid-2">{TEACHERS_DATA.map((it) => <TeacherCard key={it.slug} it={it} />)}</div>
        </div>
      </section>
      <CtaSection noTopPad />
    </>
  )
}

export function About() {
  return (
    <>
      <PageHero eyebrow="eyebrow.about" title="nav.about" subtitle="about.subtitle" />
      <section><AboutBlock /></section>
      <section className="section--alt">
        <div className="container">
          <TrustStrip style={{ marginBottom: 56 }} />
          <SectionHead title="about.campus.title" subtitle="about.campus.subtitle" />
          <FeatureGrid boxed />
        </div>
      </section>
      <CtaSection />
    </>
  )
}

export function Blog() {
  const [filter, setFilter] = useState('all')
  const [article, setArticle] = useState(null)
  const list = filter === 'all' ? ARTICLES_DATA : ARTICLES_DATA.filter((a) => a.category === filter)
  return (
    <>
      <PageHero eyebrow="eyebrow.blog" title="page.blog.title" subtitle="blog.subtitle" />
      <section>
        <div className="container">
          <FilterTabs tabs={BLOG_TABS} value={filter} onChange={setFilter} />
          <div className="grid grid-3">{list.map((p) => <ArticleCard key={p.slug} p={p} onSelect={setArticle} />)}</div>
        </div>
      </section>
      <ArticleModal article={article} onClose={() => setArticle(null)} />
    </>
  )
}

export function Booking() {
  const { lang, t } = useApp()
  const [params] = useSearchParams()
  const initCourse = params.get('course') || ''
  const [form, setForm] = useState({ ...EMPTY_FORM, course_slug: hasCourse(initCourse) ? initCourse : '' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  useEffect(() => {
    const c = params.get('course') || ''
    if (c && hasCourse(c)) setForm((f) => ({ ...f, course_slug: c }))
  }, [params])

  const bind = (k) => ({ value: form[k], onChange: (e) => { setError(''); setForm((f) => ({ ...f, [k]: e.target.value })) } })

  const submit = async (e) => {
    e.preventDefault()
    const phone = form.phone.trim()
    if (phone.length < 7) return setError(t('booking.err.phone'))
    setSubmitting(true); setError('')
    try {
      setResult(await submitBookingToApi({
        parent_name: form.parent_name.trim(),
        child_name: form.child_name.trim(),
        child_age: form.child_age ? Number(form.child_age) : null,
        phone,
        course_slug: form.course_slug || null,
        preferred_date: form.preferred_date || null,
        note: form.note.trim() || null,
      }))
    } catch (err) {
      setError(t(err?.code === 'BOOKING_INCOMPLETE' ? 'booking.err.incomplete' : 'booking.err.submit'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <PageHero eyebrow="eyebrow.booking" title="page.booking.title" subtitle="booking.subtitle" />
      <section>
        <div className="container booking-layout">
          <aside className="booking-aside">
            <h2>{t('booking.steps.title')}</h2>
            <div className="booking-steps">
              {[1, 2, 3].map((n) => (
                <div className="booking-step" key={n}>
                  <span className="booking-step-num">{n}</span>
                  <div>
                    <h4>{t(`booking.step${n}.title`)}</h4>
                    <p>{t(`booking.step${n}.desc`)}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="booking-info-box">
              {[['location-dot', 'footer.address'], ['phone', 'footer.phone'], ['clock', 'footer.hours.weekday'], ['clock', 'footer.hours.weekend']].map(([ic, k]) => (
                <div key={k}><i className={`fa-solid fa-${ic}`} /><span>{t(k)}</span></div>
              ))}
            </div>
          </aside>

          <div className="booking-card">
            {result ? (
              <div className="form-success-card">
                <div className="success-icon"><i className="fa-solid fa-check" /></div>
                <h3>{t('booking.success.title')}</h3>
                <p>{t('booking.success.desc')}</p>
                {result.mode === 'local-demo' && <p style={{ fontSize: 12.5, opacity: 0.85 }}>{t('booking.success.demoNote')}</p>}
                <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <Link to="/" className="btn btn-primary btn-sm">{t('action.backHome')}</Link>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setResult(null); setForm(EMPTY_FORM) }}>
                    {t('action.bookAnother')}
                  </button>
                </div>
              </div>
            ) : (
              <form className="form-grid" onSubmit={submit}>
                {[
                  ['bk-parent', 'parent_name', 'booking.form.name', 'booking.form.namePh', { required: true }],
                  ['bk-child', 'child_name', 'booking.form.child', 'booking.form.childPh', { required: true }],
                  ['bk-age', 'child_age', 'booking.form.age', 'booking.form.agePh', { type: 'number', min: '0', max: '15', step: '0.5' }],
                  ['bk-phone', 'phone', 'booking.form.phone', 'booking.form.phonePh', { type: 'tel', required: true }],
                ].map(([id, k, labelK, phK, props]) => (
                  <div className="field" key={id}>
                    <label htmlFor={id}>{t(labelK)}{props.required && <span className="req">*</span>}</label>
                    <input id={id} placeholder={t(phK)} {...props} {...bind(k)} />
                  </div>
                ))}
                <div className="field">
                  <label htmlFor="bk-course">{t('booking.form.course')}</label>
                  <select id="bk-course" {...bind('course_slug')}>
                    <option value="">{t('booking.form.coursePh')}</option>
                    {COURSES_DATA.map((c) => (
                      <option value={c.slug} key={c.slug}>
                        {lang === 'ja' ? `${c.name.ja}（${c.ageRange.ja}・${c.price}CNY/期）` : `${c.name.zh}（${c.ageRange.zh} · ¥${c.price}）`}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="bk-date">{t('booking.form.date')}</label>
                  <input id="bk-date" type="date" {...bind('preferred_date')} />
                </div>
                <div className="field full">
                  <label htmlFor="bk-note">{t('booking.form.note')}</label>
                  <textarea id="bk-note" rows="3" placeholder={t('booking.form.notePh')} {...bind('note')} />
                </div>
                {error && <div className="field full"><div className="form-error">{error}</div></div>}
                <div className="field full">
                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
                    <i className="fa-solid fa-paper-plane" /> {t(submitting ? 'action.submitting' : 'action.submit')}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
