import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { RevealText } from './RevealText'

interface SectionProps {
  id: string
  /** Título visible de la sección (h2). */
  title: string
  /** Texto de apoyo, alineado a la derecha del título en escritorio. */
  intro?: ReactNode
  children?: ReactNode
  /** Contenido a todo el ancho, entre el encabezado y children (fuera del contenedor). */
  bleed?: ReactNode
  className?: string
}

/**
 * Bloque de sección con encabezado asimétrico:
 *   [ Título (7 col) ]              [ intro (4 col) ]
 *   [ contenido ........................................ ]
 * En móvil, el intro pasa debajo del título.
 */
export function Section({ id, title, intro, children, bleed, className }: SectionProps) {
  const headingId = `${id}-title`
  return (
    <section id={id} aria-labelledby={headingId} className={cn('py-24 md:py-36', className)}>
      <div className="container-site">
        <header className="grid gap-6 md:grid-cols-12 md:items-end">
          <h2 id={headingId} className="text-h2 md:col-span-7">
            <RevealText>{title}</RevealText>
          </h2>
          {intro && <div className="max-w-md text-fg-muted md:col-span-4 md:col-start-9">{intro}</div>}
        </header>
        {!bleed && children && <div className="mt-14 md:mt-20">{children}</div>}
      </div>
      {bleed && <div className="mt-10 md:mt-14">{bleed}</div>}
      {bleed && children && <div className="container-site mt-14 md:mt-20">{children}</div>}
    </section>
  )
}
