import { useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'

const NAV = [
  ['/', 'nav.home', { end: true }],
  ['/courses', 'nav.courses'],
  ['/teachers', 'nav.teachers'],
  ['/about', 'nav.about'],
  ['/blog', 'nav.blog'],
  ['/booking', 'nav.booking', { cta: true }],
]

export function Brand({ onClick }) {
  const { t } = useApp()
  return (
    <Link to="/" className="brand" onClick={onClick}>
      <span className="logo-frame"><img className="logo-img" src="/HILOGO_20251113103536.webp" alt={t('brand.name')} /></span>
      <span className="brand-text">
        <span className="name">{t('brand.name')}</span>
        <span className="tagline">{t('brand.tagline')}</span>
      </span>
    </Link>
  )
}

export function Header() {
  const { lang, setLang, theme, toggleTheme, t } = useApp()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  const isDark = theme === 'dark'
  const themeLabel = t(isDark ? 'theme.toLight' : 'theme.toDark')

  return (
    <header className="header">
      <div className="container">
        <Brand onClick={close} />
        <nav className={`nav ${open ? 'open' : ''}`} aria-label={t('aria.mainNav')}>
          {NAV.map(([to, key, o = {}]) => (
            <NavLink key={to} to={to} end={o.end} onClick={close} className={({ isActive }) => [o.cta && 'nav-cta', isActive && 'active'].filter(Boolean).join(' ')}>
              {t(key)}
            </NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <div className="lang-toggle" role="group" aria-label={t('lang.label')}>
            {[['zh', '中文', '中'], ['ja', '日本語', '日']].map(([code, full, short]) => (
              <button key={code} type="button" className={lang === code ? 'active' : ''} onClick={() => setLang(code)}>
                <span className="lang-full">{full}</span><span className="lang-short">{short}</span>
              </button>
            ))}
          </div>
          <button className="icon-btn" onClick={toggleTheme} aria-label={themeLabel} title={themeLabel}>
            <i className={`fa-solid ${isDark ? 'fa-sun' : 'fa-moon'}`} />
          </button>
          <button type="button" className="icon-btn menu-btn" onClick={() => setOpen((o) => !o)} aria-label={t(open ? 'aria.closeMenu' : 'aria.openMenu')} aria-expanded={open}>
            <i className={`fa-solid ${open ? 'fa-xmark' : 'fa-bars'}`} />
          </button>
        </div>
      </div>
    </header>
  )
}

export function Footer() {
  const { lang, t } = useApp()
  const year = new Date().getFullYear()
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div><Brand /><p className="about-text">{t('footer.about')}</p></div>
          <div>
            <h4>{t('footer.quickLinks')}</h4>
            {NAV.slice(1).map(([to, key]) => <Link className="link" key={to} to={to}>{t(key)}</Link>)}
          </div>
          <div>
            <h4>{t('footer.contact')}</h4>
            <div className="contact-line"><i className="fa-solid fa-location-dot" /><span>{t('footer.address')}</span></div>
            <div className="contact-line"><i className="fa-solid fa-phone" /><span>{t('footer.phone')}</span></div>
            <div className="contact-line"><i className="fa-solid fa-envelope" /><a className="link" style={{ padding: 0 }} href="mailto:contact@hien-edu.online">{t('footer.emailPublic')}</a></div>
            <div className="contact-line"><i className="fa-solid fa-arrow-up-right-from-square" /><a className="link" style={{ padding: 0 }} href="https://mail.hien-edu.online/" target="_blank" rel="noreferrer">{t('footer.emailStaff')}</a></div>
          </div>
          <div>
            <h4>{t('footer.hours')}</h4>
            <div className="hours-card">
              <span>{t('footer.hours.weekday')}</span>
              <span>{t('footer.hours.weekend')}</span>
              <Link to="/booking" className="btn btn-primary btn-sm" style={{ marginTop: 8, width: '100%' }}>{t('footer.visitCta')}</Link>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>{`© ${year} ${t('brand.name')}${lang === 'ja' ? ' ' : ' · '}${t('footer.copyright')}`}</span>
          <Link className="link" to="/about">{t('footer.terms')}</Link>
        </div>
      </div>
    </footer>
  )
}
