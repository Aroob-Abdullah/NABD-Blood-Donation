import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import ar from './ar'
import en from './en'

const DICTIONARIES = { ar, en }
const STORAGE_KEY = 'nabd_lang'

const I18nContext = createContext(null)

function readInitialLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'ar' || saved === 'en') return saved
  } catch {
    /* storage not available */
  }
  return 'ar'
}

function lookup(dict, key) {
  return key.split('.').reduce((node, part) => (node == null ? undefined : node[part]), dict)
}

/**
 * Replace {name} placeholders with values.
 * Each value is wrapped in Unicode "first strong isolate" marks so mixed text
 * renders correctly, e.g. "فصيلة دمك (A+)" instead of "فصيلة دمك (+A)".
 */
const PLURALS = {}
function pluralRules(lang) {
  return (PLURALS[lang] ??= new Intl.PluralRules(lang === 'ar' ? 'ar' : 'en'))
}

function interpolate(text, params) {
  if (!params) return text
  return text.replace(/\{(\w+)\}/g, (_, k) => (params[k] === undefined || params[k] === null ? `{${k}}` : `\u2068${params[k]}\u2069`))
}

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(readInitialLang)

  useEffect(() => {
    const html = document.documentElement
    html.lang = lang
    html.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      /* ignore */
    }
  }, [lang])

  const t = useCallback(
    (key, params) => {
      let value = lookup(DICTIONARIES[lang], key) ?? lookup(DICTIONARIES.ar, key)
      // plural forms: key_zero / _one / _two / _few / _many (Arabic has all six CLDR categories)
      if (typeof params?.n === 'number') {
        const form = lookup(DICTIONARIES[lang], `${key}_${pluralRules(lang).select(params.n)}`)
        if (typeof form === 'string') value = form
      }
      if (typeof value !== 'string') return key
      return interpolate(value, params)
    },
    [lang],
  )

  const value = useMemo(
    () => ({
      lang,
      dir: lang === 'ar' ? 'rtl' : 'ltr',
      isRTL: lang === 'ar',
      t,
      setLang: setLangState,
      toggleLang: () => setLangState((l) => (l === 'ar' ? 'en' : 'ar')),
    }),
    [lang, t],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>')
  return ctx
}
