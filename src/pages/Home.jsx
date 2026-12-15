import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import { ARTICLES_DATA, COURSES_DATA, TEACHERS_DATA } from '../data/siteData.js'
import { AboutBlock, ArticleCard, ArticleModal, CourseCard, CtaSection, FeatureGrid, SectionHead, TeacherCard, TrustStrip } from '../components/Blocks.jsx'

const SLIDES = [
  ['/images/hero-learning.webp', 'center center', 'hero.slide1.title', 'hero.slide1.subtitle', 'hero.slide1.cta', '/booking', 'hero.slide1.secondary', '/courses'],
  ['/images/hero-courses.webp', 'center center', 'hero.slide2.title', 'hero.slide2.subtitle', 'hero.slide1.secondary', '/courses', 'hero.slide2.secondary', '/booking'],
  ['/images/hero-online.webp', 'center 15%', 'hero.slide3.title', 'hero.slide3.subtitle', 'action.learnMore', '/about', 'hero.slide3.secondary', '/booking'],
]
const REVIEWS = [['/images/parent-zhang.webp', 'review.pop.1'], ['/images/parent-li.webp', 'review.pop.2']]

function Hero() {
  const { t } = useApp()
  const [idx, setIdx] = useState(0)
  const [paused, setPaused] = useState(false)
  const [touchX, setTouchX] = useState(null)

  useEffect(() => {
    if (paused) return
    const id = setTimeout(() => setIdx((i) => (i + 1) % SLIDES.length), 5500)
    return () => clearTimeout(id)
  }, [idx, paused])

  const step = (d) => setIdx((i) => (i + d + SLIDES.length) % SLIDES.length)
  const [, , titleK, subK, ctaK, ctaTo, secK, secTo] = SLIDES[idx]

  return (
    <section
      className="hero"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => setTouchX(e.touches[0]?.clientX ?? null)}
      onTouchEnd={(e) => {
        if (touchX === null) return
        const d = (e.changedTouches[0]?.clientX ?? touchX) - touchX
        if (Math.abs(d) > 40) step(d < 0 ? 1 : -1)
        setTouchX(null)
      }}
    >
      <div className="hero-stage" aria-hidden="true">
        {SLIDES.map(([src, pos], i) => (
          <div key={src} className={`hero-bg-layer ${i === idx ? 'active' : ''}`}>
            <img className="hero-bg-img" src={src} alt="" style={{ objectPosition: pos }} loading="eager" decoding="async" />
          </div>
        ))}
        <div className="hero-overlay" />
      </div>
      <div className="hero-slide">
        <div className="container">
          <div className="hero-content" key={idx}>
            <span className="hero-badge"><i className="fa-solid fa-star" /> {t('hero.badge')}</span>
            <h1>{t(titleK)}</h1>
            <p>{t(subK)}</p>
            <div className="hero-actions">
              <Link to={ctaTo} className="btn btn-primary">{t(ctaK)} <i className="fa-solid fa-arrow-right" /></Link>
              <Link to={secTo} className="btn btn-glass">{t(secK)}</Link>
            </div>
          </div>
        </div>
      </div>
      <div className="hero-controls">
        <div className="container">
          <div className="hero-dots">
            {SLIDES.map(([src, , tk], i) => (
              <button key={src} type="button" className={i === idx ? 'active' : ''} onClick={() => setIdx(i)} aria-label={t(tk)} aria-current={i === idx ? 'true' : undefined} />
            ))}
          </div>
          <div className="hero-arrows">
            <button type="button" className="hero-arrow" onClick={() => step(-1)} aria-label={t('aria.prevSlide')}><i className="fa-solid fa-chevron-left" /></button>
            <button type="button" className="hero-arrow" onClick={() => step(1)} aria-label={t('aria.nextSlide')}><i className="fa-solid fa-chevron-right" /></button>
          </div>
        </div>
      </div>
    </section>
  )
}

function HomeSection({ alt, id, name, moreTo, moreKey, children }) {
  const { t } = useApp()
  return (
    <section id={id} className={alt ? 'section--alt' : undefined}>
      <div className="container">
        <SectionHead eyebrow={`eyebrow.${name}`} title={`${name}.title`} subtitle={`${name}.subtitle`} />
        {children}
        {moreTo && (
          <div className="section-foot-cta">
            <Link to={moreTo} className="btn btn-secondary">{t(moreKey)} <i className="fa-solid fa-arrow-right" /></Link>
          </div>
        )}
      </div>
    </section>
  )
}

export default function Home() {
  const { t } = useApp()
  const [article, setArticle] = useState(null)
  return (
    <>
      <Hero />
      <div className="trust-strip-wrap"><div className="container"><TrustStrip /></div></div>
      <HomeSection name="features"><FeatureGrid /></HomeSection>
      <HomeSection alt name="courses" moreTo="/courses" moreKey="action.viewAllCourses">
        <div className="grid grid-3">{COURSES_DATA.filter((c) => c.featured).map((c) => <CourseCard key={c.slug} c={c} />)}</div>
      </HomeSection>
      <HomeSection name="teachers" moreTo="/teachers" moreKey="action.viewAllTeachers">
        <div className="grid grid-2">{TEACHERS_DATA.filter((x) => x.featured).map((it) => <TeacherCard key={it.slug} it={it} />)}</div>
      </HomeSection>
      <section className="section--alt"><AboutBlock home /></section>
      <HomeSection id="blog" name="blog" moreTo="/blog" moreKey="action.viewAllBlog">
        <div className="grid grid-2">{ARTICLES_DATA.slice(0, 2).map((p) => <ArticleCard key={p.slug} p={p} onSelect={setArticle} />)}</div>
      </HomeSection>
      <HomeSection alt name="testimonials">
        <div className="grid grid-2">
          {REVIEWS.map(([src, k]) => (
            <div className="card review review--img" key={k}>
              <div className="review-top">
                <img className="review-avatar" src={src} alt={t(`${k}.author`)} loading="lazy" />
                <div><h4>{t(`${k}.author`)}</h4><div className="review-child">{t(`${k}.child`)}</div></div>
              </div>
              <div className="stars" aria-label={t('aria.fiveStars')}>{[0, 1, 2, 3, 4].map((n) => <i className="fa-solid fa-star" key={n} />)}</div>
              <p>{t(`${k}.text`)}</p>
            </div>
          ))}
        </div>
      </HomeSection>
      <CtaSection />
      <ArticleModal article={article} onClose={() => setArticle(null)} />
    </>
  )
}
