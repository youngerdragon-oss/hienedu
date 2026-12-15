import { createContext, useContext, useEffect, useState } from 'react'
import { messages } from '../i18n/messages.js'

const AppContext = createContext(null)
const getSaved = (k, def, valid) => {
  if (typeof window === 'undefined') return def
  const v = localStorage.getItem(k)
  return valid ? (valid.includes(v) ? v : def) : v || def
}

export function AppProvider({ children }) {
  const [theme, setTheme] = useState(() => getSaved('hienedu-theme', 'light'))
  const [lang, setLang] = useState(() => getSaved('hienedu-lang', 'zh', ['zh', 'ja']))
  const li = lang === 'ja' ? 1 : 0
  const t = (k) => {
    const v = messages[k]
    return Array.isArray(v) ? v[li] ?? v[0] : v ?? k
  }

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('hienedu-theme', theme)
  }, [theme])

  useEffect(() => {
    localStorage.setItem('hienedu-lang', lang)
    document.documentElement.setAttribute('lang', lang === 'ja' ? 'ja' : 'zh-CN')
    document.title = t('meta.title')
    document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.description'))
  }, [lang])

  const toggleTheme = () => setTheme((x) => (x === 'light' ? 'dark' : 'light'))

  return (
    <AppContext.Provider value={{ theme, toggleTheme, lang, setLang, t }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp 必须在 AppProvider 内使用')
  return ctx
}
