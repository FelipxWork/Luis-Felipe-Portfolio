import { createContext, useContext } from 'react'
import type { Dictionary } from './es'

export const LOCALES = ['es', 'en'] as const
export type Locale = (typeof LOCALES)[number]

export interface I18nValue {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: Dictionary
}

export const I18nContext = createContext<I18nValue | null>(null)

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n debe usarse dentro de <I18nProvider>')
  return ctx
}

/** Interpolación simple: format('{name} — x', { name: 'A' }) */
export function format(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => vars[key] ?? `{${key}}`)
}
