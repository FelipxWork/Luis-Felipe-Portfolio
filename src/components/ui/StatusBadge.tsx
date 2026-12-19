import { useI18n } from '@/i18n/context'
import type { ProjectStatus } from '@/data/projects'
import { cn } from '@/lib/cn'

const dot: Record<ProjectStatus | 'pending', string> = {
  completed: 'bg-success',
  'in-progress': 'bg-warning',
  paused: 'bg-fg-muted',
  pending: 'bg-transparent ring-1 ring-fg-muted',
}

/** Estado real del proyecto. `null` se muestra como "por confirmar", nunca como terminado. */
export function StatusBadge({ status, className }: { status: ProjectStatus | null; className?: string }) {
  const { t } = useI18n()
  const key = status ?? 'pending'

  return (
    <span className={cn('inline-flex items-center gap-2 text-xs text-fg-muted', className)}>
      <span aria-hidden="true" className={cn('size-1.5 rounded-full', dot[key])} />
      {t.status[key]}
    </span>
  )
}
