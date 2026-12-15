import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import { FEATURES, STATS } from '../data/siteData.js'

export function PageHero({ eyebrow, title, subtitle }) {
  const { t } = useApp()
  return (
    <div className="page-hero"><div className="container">
      <span className="eyebrow">{t(eyebrow)}</span>
      <h1>{t(title)}</h1>
      <p>{t(subtitle)}</p>
    </div></div>
  )
}

export function SectionHead({ eyebrow, title, subtitle, left }) {
  const { t } = useApp()
  return (
    <div className={`section-head${left ? ' section-head--left' : ''}`}>
      {eyebrow && <span className="eyebrow">{t(eyebrow)}</span>}
      <h2>{t(title)}</h2>
      {subtitle && <p>{t(subtitle)}</p>}
    </div>
  )
}

export function CtaSection({ noTopPad }) {
  const { t } = useApp()
  return (
    <section style={noTopPad ? { paddingTop: 0 } : undefined}>
      <div className="container"><div className="cta">
        <h2>{t('cta.title')}</h2>
        <p>{t('cta.subtitle')}</p>
        <Link to="/booking" className="btn"><i className="fa-solid fa-paper-plane" /> {t('action.book')}</Link>
      </div></div>
    </section>
  )
}

export function FilterTabs({ tabs, value, onChange }) {
  const { t } = useApp()
  return (
    <div className="filter-tabs" role="tablist">
      {tabs.map(([key, labelKey]) => (
        <button key={key} type="button" role="tab" aria-selected={value === key} className={`filter-tab ${value === key ? 'active' : ''}`} onClick={() => onChange(key)}>
          {t(labelKey)}
        </button>
      ))}
    </div>
  )
}

export function TrustStrip({ style }) {
  const { t } = useApp()
  return (
    <div className="trust-strip" style={style}>
      {STATS.map(([icon, k]) => (
        <div className="trust-item" key={k}>
          <div className="trust-icon"><i className={icon} /></div>
          <div><div className="trust-num">{t(`${k}.num`)}</div><div className="trust-label">{t(`${k}.label`)}</div></div>
        </div>
      ))}
    </div>
  )
}

export function FeatureGrid({ boxed }) {
  const { t } = useApp()
  return (
    <div className="grid grid-4">
      {FEATURES.map(([icon, k]) => {
        const card = (
          <div className="feature-card" key={k} style={boxed ? { padding: 0 } : undefined}>
            <div className="icon"><i className={icon} /></div>
            <h3>{t(`${k}.title`)}</h3>
            <p>{t(`${k}.desc`)}</p>
          </div>
        )
        return boxed ? <div className="card" key={k}>{card}</div> : card
      })}
    </div>
  )
}

export function AboutBlock({ home }) {
  const { t } = useApp()
  const lazy = home ? 'lazy' : undefined
  return (
    <div className="container about-grid">
      <div className="about-text">
        <SectionHead left eyebrow={home && 'eyebrow.about'} title="about.title" subtitle={home && 'about.subtitle'} />
        <p>{t('about.p1')}</p>
        <p>{t('about.p2')}</p>
        <div className="values">
          {['about.value1', 'about.value2', 'about.value3'].map((k) => (
            <div className="value-item" key={k}><i className="fa-solid fa-circle-check" /> {t(k)}</div>
          ))}
        </div>
        {home && (
          <div style={{ marginTop: 28 }}>
            <Link to="/about" className="btn btn-secondary btn-sm">{t('action.learnMore')} <i className="fa-solid fa-arrow-right" /></Link>
          </div>
        )}
      </div>
      <div className="about-collage">
        <img className="about-photo-main" src="/images/hero-learning.webp" alt={t('about.title')} loading={lazy} />
        <img className="about-photo-sub" src="/images/course-art.webp" alt={t('courses.title')} loading={lazy} />
        <div className="about-float-badge">
          <span className="badge-num">{t('stat.1.num')}</span>
          <span className="badge-desc">{t('about.badgeDesc')}</span>
        </div>
      </div>
    </div>
  )
}

export function CourseCard({ c }) {
  const { lang, t } = useApp()
  return (
    <div className="card course course--img">
      <div className="course-img">
        <img src={c.img} alt={c.name[lang]} loading="lazy" />
        <div className="course-badges">
          <span className="course-cat">{c.cat[lang]}</span>
          <span className="course-age"><i className="fa-regular fa-face-smile" /> {c.ageRange[lang]}</span>
        </div>
      </div>
      <div className="course-body">
        <h3>{c.name[lang]}</h3>
        <p>{c.desc[lang]}</p>
        <div className="course-meta"><span><i className="fa-regular fa-clock" /> {c.sessions[lang]}</span></div>
        <div className="course-foot">
          <div>
            <span className="course-price">{lang === 'ja' ? `${c.price}CNY` : `¥${c.price}`}</span>
            <span className="course-unit">{t('courses.unit')}</span>
          </div>
          <Link to={`/booking?course=${c.slug}`} className="btn-enroll">{t('action.enroll')} <i className="fa-solid fa-arrow-right" /></Link>
        </div>
      </div>
    </div>
  )
}

export function TeacherCard({ it }) {
  const { lang } = useApp()
  return (
    <div className="card teacher teacher--img">
      <div className="teacher-photo-wrap">
        <img className={`teacher-photo ${it.portraitZoom ? 'teacher-photo--portrait-zoom' : ''}`} src={it.img} alt={it.name[lang]} loading="lazy" />
      </div>
      <div className="teacher-info">
        <h3>{it.name[lang]}</h3>
        <div className="role">{it.title[lang]}</div>
        <p>{it.bio[lang]}</p>
        <div className="teacher-tags">{it.tags[lang].map((tag) => <span className="teacher-tag" key={tag}>{tag}</span>)}</div>
      </div>
    </div>
  )
}

export function ArticleCard({ p, onSelect }) {
  const { lang, t } = useApp()
  return (
    <article className="card post post--img">
      <div className="post-img"><img src={p.img} alt={p.title[lang]} loading="lazy" /></div>
      <div className="post-body">
        <div className="post-meta">
          <span className="post-cat">{p.cat[lang]}</span>
          <span className="post-date"><i className="fa-regular fa-calendar" /> {p.date}</span>
        </div>
        <h3>{p.title[lang]}</h3>
        <p>{p.excerpt[lang]}</p>
        <button type="button" className="post-more" onClick={() => onSelect(p)}>{t('action.readMore')} <i className="fa-solid fa-arrow-right" /></button>
      </div>
    </article>
  )
}

export function ArticleModal({ article, onClose }) {
  const { lang, t } = useApp()
  useEffect(() => {
    if (!article) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [article, onClose])
  if (!article) return null
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={article.title[lang]} onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label={t('aria.close')}><i className="fa-solid fa-xmark" /></button>
        <img className="modal-cover" src={article.img} alt={article.title[lang]} />
        <div className="modal-body">
          <div className="post-meta" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <span className="post-cat">{article.cat[lang]}</span>
            <span className="post-date"><i className="fa-regular fa-calendar" /> {article.date}</span>
          </div>
          <h2>{article.title[lang]}</h2>
          {article.paragraphs[lang].map((para, i) => <p key={i}>{para}</p>)}
          <div className="modal-foot">
            <span style={{ fontSize: 14, color: 'var(--c-text-soft)' }}>{t('blog.modal.cta')}</span>
            <Link to="/booking" className="btn btn-primary btn-sm" onClick={onClose}><i className="fa-solid fa-paper-plane" /> {t('action.book')}</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
