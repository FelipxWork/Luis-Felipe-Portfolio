import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { I18nContext, LOCALES, type Locale } from './context'
import es from './es'
import en from './en'

const STORAGE_KEY = 'lfp.locale'
const dictionaries = { es, en } as const

function readStoredLocale(): Locale {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored && (LOCALES as readonly string[]).includes(stored)) return stored as Locale
  } catch {
    // localStorage puede no estar disponible (modo privado estricto): se usa el idioma inicial.
  }
  return 'es'
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(readStoredLocale)

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      /* sin persistencia: no es crítico */
    }
  }, [])

  // Mantiene <html lang> sincronizado (lectores de pantalla, SEO).
  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  const value = useMemo(() => ({ locale, setLocale, t: dictionaries[locale] }), [locale, setLocale])

  return <I18nContext value={value}>{children}</I18nContext>
}
