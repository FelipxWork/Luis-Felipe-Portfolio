import { ArrowUpRight } from 'lucide-react'
import { useI18n } from '@/i18n/context'
import { site, SOCIAL_KEYS } from '@/data/site'
import { safeExternalUrl } from '@/lib/url'
import { RevealText } from '@/components/ui/RevealText'
import { ContactForm } from './ContactForm'

/**
 * Contacto: título grande a la izquierda y formulario a la derecha.
 * Los canales (WhatsApp, correo, GitHub, LinkedIn) solo aparecen cuando tienen un valor real en src/data/site.ts.
 */
export function Contact() {
  const { t } = useI18n()
  const channels = SOCIAL_KEYS.map((key) => ({ key, href: safeExternalUrl(site[key]) })).filter(
    (c): c is { key: (typeof SOCIAL_KEYS)[number]; href: string } => c.href !== null,
  )

  return (
    <section id="contact" aria-labelledby="contact-title" className="border-t border-line py-24 md:py-36">
      <div className="container-site grid gap-14 md:grid-cols-12 md:gap-6">
        <div className="md:col-span-5">
          <h2 id="contact-title" className="text-h1">
            <RevealText>{t.contact.title}</RevealText>
          </h2>
          <p className="mt-6 max-w-md text-lede text-fg-muted">{t.contact.intro}</p>

          {channels.length > 0 && (
            <div className="mt-12">
              <h3 className="font-sans text-sm font-semibold text-fg-muted">{t.contact.channels}</h3>
              <ul className="mt-4 grid gap-1 border-t border-line">
                {channels.map(({ key, href }) => {
                  const newTab = href.startsWith('https:')
                  return (
                    <li key={key} className="border-b border-line">
                      <a
                        href={href}
                        {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                        className="group/channel flex items-center justify-between py-4 transition-colors hover:text-fg"
                      >
                        {t.social[key]}
                        <ArrowUpRight
                          size={18}
                          aria-hidden="true"
                          className="text-fg-muted transition-transform duration-500 group-hover/channel:translate-x-0.5 group-hover/channel:-translate-y-0.5"
                        />
                        {newTab && <span className="sr-only">{t.a11y.opensInNewTab}</span>}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </div>

        <div className="relative md:col-span-6 md:col-start-7">
          <ContactForm />
        </div>
      </div>
    </section>
  )
}
