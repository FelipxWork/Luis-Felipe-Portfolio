import { useI18n } from '@/i18n/context'
import { site } from '@/data/site'
import { Monogram } from '@/components/Navbar/Monogram'
import { RevealText } from '@/components/ui/RevealText'

/**
 * Sobre mí — composición editorial:
 *   [ foto (4 col) ]  [ título grande + entrada (7 col) ]
 *                     [ perfil | cómo trabajo | objetivos ]
 *   [ formación ................ ] [ intereses ] [ idiomas ]
 * Toda la información proviene del CV de Luis Felipe.
 */
export function About() {
  const { t } = useI18n()
  const a = t.about

  return (
    <section id="about" aria-labelledby="about-title" className="border-t border-line py-24 md:py-36">
      <div className="container-site grid gap-14 md:grid-cols-12 md:gap-6">
        {/* Foto: marco con proporción fija (sin CLS) */}
        <figure className="md:col-span-4">
          <div className="surface relative aspect-[4/5] overflow-hidden rounded-panel">
            {site.photo ? (
              <img
                src={site.photo}
                alt={a.photoAlt}
                width={800}
                height={1000}
                loading="lazy"
                decoding="async"
                className="size-full object-cover"
              />
            ) : (
              <div className="flex size-full flex-col items-center justify-center gap-4 text-fg-muted">
                <Monogram className="size-16 opacity-70" />
                <span className="text-sm">{a.photoPending}</span>
              </div>
            )}
          </div>
        </figure>

        <div className="md:col-span-7 md:col-start-6">
          <h2 id="about-title" className="text-h2">
            <RevealText>{a.title}</RevealText>
          </h2>
          <p className="mt-8 max-w-[60ch] text-lede text-fg-muted">{a.lead}</p>

          <dl className="mt-14 grid gap-10 border-t border-line pt-10 sm:grid-cols-3 sm:gap-6">
            {(
              [
                [a.profileTitle, a.profile],
                [a.approachTitle, a.approach],
                [a.goalsTitle, a.goals],
              ] as const
            ).map(([title, body]) => (
              <div key={title}>
                <dt className="font-display text-lg font-semibold">{title}</dt>
                <dd className="mt-3 text-[0.9375rem] text-fg-muted">{body}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="grid gap-10 border-t border-line pt-10 md:col-span-12 md:grid-cols-12 md:gap-6">
          <div className="md:col-span-5">
            <h3 className="font-display text-lg font-semibold">{a.educationTitle}</h3>
            <ol className="mt-5 grid gap-5">
              {a.education.map((item) => (
                <li key={item.title} className="grid gap-1 sm:grid-cols-[8.5rem_1fr] sm:gap-4">
                  <span className="text-sm text-fg-muted tabular-nums">{item.period}</span>
                  <span>
                    <span className="block">{item.title}</span>
                    <span className="text-sm text-fg-muted">{item.place}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="md:col-span-4 md:col-start-7">
            <h3 className="font-display text-lg font-semibold">{a.interestsTitle}</h3>
            <ul className="mt-5 flex flex-wrap gap-2">
              {a.interests.map((interest) => (
                <li key={interest} className="rounded-full border border-line px-3.5 py-1.5 text-sm text-fg-muted">
                  {interest}
                </li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-2 md:col-start-11">
            <h3 className="font-display text-lg font-semibold">{a.languagesTitle}</h3>
            <ul className="mt-5 grid gap-2 text-sm text-fg-muted">
              {a.languages.map((lang) => (
                <li key={lang}>{lang}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
