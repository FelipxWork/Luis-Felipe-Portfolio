import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Link, type To } from 'react-router'
import { cn } from '@/lib/cn'

/**
 * Botón "tinta": píldora con contorno y un disco ámbar al final. Al pasar el cursor (o con foco de
 * teclado) un círculo crece desde el disco hasta llenar la píldora, el texto invierte su color y la
 * flecha sale de su disco mientras entra una nueva. Estilos en global.css (.ink-cta).
 */
export function InkLink({
  to,
  label,
  diagonal = false,
  className,
}: {
  to: To
  label: string
  diagonal?: boolean
  className?: string
}) {
  const Arrow = diagonal ? ArrowUpRight : ArrowRight
  return (
    <Link to={to} className={cn('ink-cta', diagonal && 'ink-cta-diagonal', className)}>
      <span className="ink-cta-label">{label}</span>
      <span aria-hidden="true" className="ink-cta-mark">
        <Arrow className="ink-cta-arrow ink-cta-out" strokeWidth={2} />
        <Arrow className="ink-cta-arrow ink-cta-in" strokeWidth={2} />
      </span>
    </Link>
  )
}
