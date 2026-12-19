import { useRef, type ReactNode } from 'react'
import { m, useMotionValue, useSpring } from 'motion/react'
import { cn } from '@/lib/cn'

/**
 * Atracción magnética: el contenido se desplaza levemente hacia el cursor y vuelve con un resorte.
 * Solo con ratón (pointerType 'mouse'); en táctil no hace nada. Con movimiento reducido,
 * MotionConfig reducedMotion="user" (Layout) anula la transformación.
 */
export function Magnetic({
  children,
  strength = 0.25,
  className,
}: {
  children: ReactNode
  strength?: number
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 220, damping: 16, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 220, damping: 16, mass: 0.4 })

  return (
    <m.span
      ref={ref}
      className={cn('inline-flex', className)}
      style={{ x: sx, y: sy }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse' || !ref.current) return
        const r = ref.current.getBoundingClientRect()
        x.set((e.clientX - (r.left + r.width / 2)) * strength)
        y.set((e.clientY - (r.top + r.height / 2)) * strength)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      {children}
    </m.span>
  )
}
