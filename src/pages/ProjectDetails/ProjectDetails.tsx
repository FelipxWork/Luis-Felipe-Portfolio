import { Link, useParams } from 'react-router'
import { ArrowLeft, ArrowUpRight, Check } from 'lucide-react'
import { format, useI18n } from '@/i18n/context'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { getAdjacentProject, getProject } from '@/data/projects'
import { safeExternalUrl } from '@/lib/url'
import { Button } from '@/components/ui/Button'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Tag } from '@/components/ui/Tag'
import { ProjectCover } from '@/sections/Projects/ProjectCover'
import NotFound from '@/pages/NotFound/NotFound'

/**
 * Detalle de proyecto:
 *   volver · título · ficha (categoría, estado, tecnologías, enlaces)
 *   portada grande
 *   problemática / objetivo / solución (solo los bloques confirmados)
 *   funcionalidades · capturas (si existen) · siguiente proyecto
 */
export default function ProjectDetails() {
  const { slug } = useParams()
  const project = getProject(slug)
  const { t, locale } = useI18n()
  const p = t.projects

  useDocumentMeta(
    project ? format(t.meta.projectTitle, { name: project.name }) : t.meta.notFoundTitle,
    project?.summary[locale],
  )

  if (!project) return <NotFound />

  const next = getAdjacentProject(project.slug)
  const demo = safeExternalUrl(project.demoUrl)
  const repo = safeExternalUrl(project.repoUrl)
  const narrative = (
    [
      [p.problem, project.problem],
      [p.objective, project.objective],
      [p.solution, project.solution],
    ] as const
  ).filter(([, body]) => body !== null)

  return (
    <article className="pt-28 md:pt-36">
      <div className="container-site">
        <Button to={{ pathname: '/', hash: '#projects' }} variant="ghost" icon={<ArrowLeft size={16} />} iconPosition="start">
          {p.backToProjects}
        </Button>

        <header className="mt-10 grid gap-10 md:grid-cols-12 md:gap-6">
          <div className="md:col-span-8">
            <h1 className="text-h1">{project.name}</h1>
            <p className="mt-6 max-w-2xl text-lede text-fg-muted">{project.summary[locale]}</p>
          </div>

          <dl className="grid gap-6 self-end text-sm md:col-span-4">
            <div>
              <dt className="text-fg-muted">{p.category}</dt>
              <dd className="mt-1.5">{project.category[locale]}</dd>
            </div>
            <div>
              <dt className="text-fg-muted">{p.status}</dt>
              <dd className="mt-1.5">
                <StatusBadge status={project.status} className="text-sm text-fg" />
              </dd>
            </div>
            <div>
              <dt className="text-fg-muted">{p.links}</dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {demo && (
                  <Button href={demo} variant="secondary" icon={<ArrowUpRight size={16} />}>
                    {p.demo}
                  </Button>
                )}
                {repo && (
                  <Button href={repo} variant="secondary" icon={<ArrowUpRight size={16} />}>
                    {p.repo}
                  </Button>
                )}
                {!demo && !repo && <span className="text-fg-muted">{p.noLinks}</span>}
              </dd>
            </div>
          </dl>
        </header>
      </div>

      <div className="container-site mt-14 [container-type:inline-size] md:mt-20">
        <ProjectCover project={project} locale={locale} priority className="aspect-[16/9] rounded-panel md:aspect-[21/9]" />
      </div>

      <div className="container-site grid gap-16 py-20 md:grid-cols-12 md:gap-6 md:py-28">
        <div className="grid gap-12 md:col-span-7">
          {narrative.map(([title, body]) => (
            <section key={title}>
              <h2 className="text-h3">{title}</h2>
              <p className="mt-4 max-w-[62ch] text-lede text-fg-muted">{body![locale]}</p>
            </section>
          ))}

          {project.features.length > 0 && (
            <section>
              <h2 className="text-h3">{p.features}</h2>
              <ul className="mt-6 grid gap-4">
                {project.features.map((f) => (
                  <li key={f.es} className="flex gap-3.5 border-t border-line pt-4">
                    <Check size={18} aria-hidden="true" className="mt-1 shrink-0 text-amber" />
                    <span className="max-w-[62ch] text-fg-muted">{f[locale]}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="md:col-span-4 md:col-start-9">
          <div className="md:sticky md:top-28">
            <h2 className="font-sans text-sm font-semibold text-fg-muted">{p.stack}</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <li key={tech}>
                  <Tag className="text-sm">{tech}</Tag>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {project.images.length > 1 && (
        <section className="container-site pb-20 md:pb-28" aria-labelledby="gallery-title">
          <h2 id="gallery-title" className="text-h3">
            {p.gallery}
          </h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {project.images.slice(1).map((img) => (
              <img
                key={img.src}
                src={img.src}
                alt={img.alt[locale]}
                width={img.width}
                height={img.height}
                loading="lazy"
                decoding="async"
                className="surface w-full rounded-card object-cover"
              />
            ))}
          </div>
        </section>
      )}

      {next && (
        <Link
          to={`/projects/${next.slug}`}
          className="group/next block border-t border-line transition-colors hover:bg-bg-2"
        >
          <div className="container-site flex items-end justify-between gap-6 py-16 md:py-24">
            <div>
              <p className="text-sm text-fg-muted">{p.next}</p>
              <p className="mt-3 font-display text-h1">{next.name}</p>
            </div>
            <ArrowUpRight
              aria-hidden="true"
              className="size-10 shrink-0 text-fg-muted transition-transform duration-500 ease-out-expo group-hover/next:translate-x-1 group-hover/next:-translate-y-1 group-hover/next:text-fg md:size-14"
            />
          </div>
        </Link>
      )}
    </article>
  )
}
