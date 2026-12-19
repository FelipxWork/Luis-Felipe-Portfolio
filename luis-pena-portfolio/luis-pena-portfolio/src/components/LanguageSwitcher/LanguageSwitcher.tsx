import { LOCALES, useI18n } from '@/i18n/context'
import { cn } from '@/lib/cn'

/** Selector ES | EN. Botones con aria-pressed; el idioma persiste vía I18nProvider. */
export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale, t } = useI18n()

  return (
    <div
      role="group"
      aria-label={t.a11y.languageSwitcher}
      className={cn('inline-flex items-center rounded-full border border-line p-1 text-xs font-semibold', className)}
    >
      {LOCALES.map((code) => {
        const current = locale === code
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLocale(code)}
            aria-pressed={current}
            lang={code}
            className={cn(
              'h-8 min-w-9 rounded-full px-2.5 uppercase tracking-wide transition-colors duration-300',
              current ? 'bg-fg text-bg' : 'text-fg-muted hover:text-fg',
            )}
          >
            {code}
          </button>
        )
      })}
    </div>
  )
}
