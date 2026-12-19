import { useCallback, useMemo } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowUpRight } from 'lucide-react'
import { useI18n } from '@/i18n/context'
import { projects } from '@/data/projects'
import { Section } from '@/components/ui/Section'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Tag } from '@/components/ui/Tag'
import { CurvedLensCarousel, type LensSlide } from '@/components/ui/CurvedLensCarousel'
import { ProjectCover } from './ProjectCover'

/**
 * Proyectos.
 * 1. Carrusel WebGL con lente curva y la imagen de cada proyecto (arrastrar, flechas, botones).
 *    El lienzo es decorativo: el texto de la diapositiva activa y su enlace son HTML.
 * 2. Debajo, el índice accesible: una ficha por proyecto con estado, tecnologías y enlace.
 */
export function Projects() {
  const { t, locale } = useI18n()
  const navigate = useNavigate()

  const slides = useMemo<LensSlide[]>(
    () =>
      projects.map((p) => ({
        title: p.name,
        kicker: p.category[locale],
        caption: p.summary[locale],
        image: p.images[0]?.src ?? '',
        alt: p.images[0]?.alt[locale],
        action: (
          <Link
            to={`/projects/${p.slug}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-4 py-2 text-sm font-medium transition-colors hover:border-amber hover:text-amber"
          >
            {t.projects.view}
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        ),
      })),
    [locale, t.projects.view],
  )

  const open = useCallback((i: number) => navigate(`/projects/${projects[i]?.slug ?? ''}`), [navigate])

  return (
    <Section
      id="projects"
      title={t.projects.title}
      intro={<p>{t.projects.intro}</p>}
      className="border-t border-line"
      bleed={
        <CurvedLensCarousel
          slides={slides}
          label={t.projects.carouselLabel}
          hint={t.projects.dragHint}
          prevLabel={t.projects.carouselPrev}
          nextLabel={t.projects.carouselNext}
          onOpen={open}
          height="min(92svh, 860px)"
          ink="var(--color-fg)"
          accent="var(--color-amber)"
          className="border-y border-line"
        />
      }
    >
      <ul className="grid gap-5 sm:grid-cols-2" aria-label={t.projects.index}>
        {projects.map((p) => (
          <li key={p.slug}>
            <Link
              to={`/projects/${p.slug}`}
              className="group/project surface grid h-full grid-cols-[7rem_1fr] gap-5 rounded-card p-3 pr-5 transition-colors hover:border-line-strong md:grid-cols-[9rem_1fr]"
            >
              <ProjectCover project={p} locale={locale} className="aspect-[4/3] rounded-control" />
              <div className="flex min-w-0 flex-col py-1">
                <p className="font-mono text-xs text-amber">{p.category[locale]}</p>
                <h3 className="mt-1 text-h3">{p.name}</h3>
                <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={t.projects.stack}>
                  {p.stack.slice(0, 3).map((tech) => (
                    <li key={tech}>
                      <Tag>{tech}</Tag>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                  <StatusBadge status={p.status} />
                  <ArrowUpRight
                    size={18}
                    aria-hidden="true"
                    className="text-fg-muted transition-[transform,color] duration-500 ease-out-expo group-hover/project:translate-x-0.5 group-hover/project:-translate-y-0.5 group-hover/project:text-amber"
                  />
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  )
}
