import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react'
import { cn } from '@/lib/cn'

type CardProps<T extends ElementType> = {
  as?: T
  /** Activa el reflejo de luz que sigue al cursor (solo con puntero fino). */
  interactive?: boolean
  size?: 'card' | 'panel'
  className?: string
  children: ReactNode
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'className' | 'children'>

/**
 * Superficie con profundidad. `panel` para bloques grandes (radio mayor),
 * `card` para elementos de lista. El reflejo usa variables CSS (--mx, --my) para no re-renderizar React.
 */
export function Card<T extends ElementType = 'div'>({
  as,
  interactive = false,
  size = 'card',
  className,
  children,
  ...rest
}: CardProps<T>) {
  const Tag = (as ?? 'div') as ElementType

  return (
    <Tag
      className={cn(
        'surface relative overflow-hidden',
        size === 'panel' ? 'rounded-panel p-8 md:p-12' : 'rounded-card p-6 md:p-7',
        interactive &&
          'group/card transition-[border-color,transform] duration-500 ease-out-expo hover:border-line-strong [@media(hover:hover)]:hover:-translate-y-0.5',
        className,
      )}
      onPointerMove={
        interactive
          ? (e: React.PointerEvent<HTMLElement>) => {
              if (e.pointerType !== 'mouse') return
              const r = e.currentTarget.getBoundingClientRect()
              e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
              e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
            }
          : undefined
      }
      {...rest}
    >
      {interactive && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/card:opacity-100"
          style={{
            background:
              'radial-gradient(420px circle at var(--mx, 50%) var(--my, 0%), rgb(255 180 84 / 0.10), transparent 60%)',
          }}
        />
      )}
      <div className="relative">{children}</div>
    </Tag>
  )
}
