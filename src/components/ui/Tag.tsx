import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** Pastilla para tecnologías y categorías. Texto en minúscula/oración, sin mayúsculas forzadas. */
export function Tag({ children, icon, className }: { children: ReactNode; icon?: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-line bg-white/[0.02] px-3 py-1 text-xs text-fg-muted',
        className,
      )}
    >
      {icon && <span aria-hidden="true" className="inline-flex">{icon}</span>}
      {children}
    </span>
  )
}
