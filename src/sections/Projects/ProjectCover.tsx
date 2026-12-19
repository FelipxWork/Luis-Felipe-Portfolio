import type { Project } from '@/data/projects'
import { cn } from '@/lib/cn'

/**
 * Portada del proyecto.
 * - Si el proyecto tiene capturas reales (`images`), muestra la primera.
 * - Si no, una portada tipográfica generada (luz del color del proyecto + nombre recortado).
 *   Es claramente gráfica, no simula una captura del sistema.
 */
export function ProjectCover({
  project,
  locale,
  className,
  priority = false,
}: {
  project: Project
  locale: 'es' | 'en'
  className?: string
  priority?: boolean
}) {
  const image = project.images[0]

  return (
    <div className={cn('surface relative aspect-[16/10] overflow-hidden rounded-card', className)}>
      {image ? (
        <img
          src={image.src}
          alt={image.alt[locale]}
          width={image.width}
          height={image.height}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          className="size-full object-cover"
        />
      ) : (
        <div aria-hidden="true" className="absolute inset-0">
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(80% 90% at 85% 10%, hsl(${project.hue} 85% 62% / 0.28), transparent 60%),
                           radial-gradient(60% 70% at 10% 100%, hsl(${project.hue + 40} 80% 60% / 0.12), transparent 70%)`,
            }}
          />
          <div
            className="absolute inset-0 opacity-[0.35]"
            style={{
              backgroundImage:
                'linear-gradient(rgb(255 255 255 / 0.05) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.05) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
              maskImage: 'radial-gradient(ellipse at 70% 30%, black, transparent 75%)',
            }}
          />
          <span
            className="absolute -bottom-[0.18em] left-[-0.04em] font-display leading-none font-semibold tracking-[-0.04em] whitespace-nowrap text-transparent [font-stretch:80%]"
            style={{
              fontSize: 'clamp(4rem, 13cqw, 9rem)',
              WebkitTextStroke: '1px rgb(255 255 255 / 0.22)',
            }}
          >
            {project.name}
          </span>
        </div>
      )}
    </div>
  )
}
