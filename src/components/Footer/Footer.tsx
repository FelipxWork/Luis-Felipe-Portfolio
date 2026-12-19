import { Link } from 'react-router'
import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { useI18n } from '@/i18n/context'
import { SECTION_IDS } from '@/data/sections'
import { site, SOCIAL_KEYS } from '@/data/site'
import { safeExternalUrl } from '@/lib/url'
import { LanguageSwitcher } from '@/components/LanguageSwitcher/LanguageSwitcher'

// Año automático, calculado una vez al cargar la página.
const YEAR = new Date().getFullYear()

export function Footer() {
  const { t } = useI18n()

  // Solo se muestran redes con una URL real y válida (ver src/data/site.ts).
  const socials = SOCIAL_KEYS.map((key) => ({ key, href: safeExternalUrl(site[key]) })).filter(
    (s): s is { key: (typeof SOCIAL_KEYS)[number]; href: string } => s.href !== null,
  )

  return (
    <footer className="grain border-t border-line bg-bg-2">
      <div className="container-site grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-5">
          <p className="font-display text-3xl font-semibold tracking-[-0.03em] [font-stretch:85%] md:text-4xl">
            Luis Felipe Peña
          </p>
          <p className="mt-4 max-w-sm text-fg-muted">{t.footer.summary}</p>
        </div>

        <nav aria-labelledby="footer-nav" className="md:col-span-3 md:col-start-7">
          <h2 id="footer-nav" className="font-sans text-sm font-semibold text-fg">
            {t.footer.navigation}
          </h2>
          {/* min-h-7: área táctil ≥ 24 px (WCAG 2.2, 2.5.8) sin cambiar el ritmo visual. */}
          <ul className="mt-3 grid text-sm">
            {SECTION_IDS.map((id) => (
              <li key={id}>
                <Link
                  to={{ pathname: '/', hash: `#${id}` }}
                  className="inline-flex min-h-7 items-center text-fg-muted transition-colors hover:text-fg"
                >
                  {t.nav[id]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-3">
          {socials.length > 0 && (
            <>
            <h2 className="mb-4 font-sans text-sm font-semibold text-fg">{t.footer.social}</h2>
            <ul className="mb-8 grid text-sm">
              {socials.map(({ key, href }) => {
                const newTab = href.startsWith('https:')
                return (
                  <li key={key}>
                    <a
                      href={href}
                      {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      className="inline-flex min-h-7 items-center gap-1 text-fg-muted transition-colors hover:text-fg"
                    >
                      {t.social[key]}
                      {newTab && (
                        <>
                          <ArrowUpRight size={14} aria-hidden="true" />
                          <span className="sr-only">{t.a11y.opensInNewTab}</span>
                        </>
                      )}
                    </a>
                  </li>
                )
              })}
            </ul>
            </>
          )}
          <div>
            <p className="mb-3 text-sm font-semibold text-fg">{t.footer.language}</p>
            <LanguageSwitcher />
          </div>
        </div>
      </div>

      <div className="container-site flex flex-col-reverse items-start justify-between gap-4 border-t border-line py-6 text-sm text-fg-muted sm:flex-row sm:items-center">
        <p>
          © {YEAR} {site.name}. {t.footer.rights}
        </p>
        <Link to={{ hash: '#top' }} className="inline-flex min-h-7 items-center gap-2 transition-colors hover:text-fg">
          {t.footer.backToTop}
          <ArrowUp size={14} aria-hidden="true" />
        </Link>
      </div>
    </footer>
  )
}
