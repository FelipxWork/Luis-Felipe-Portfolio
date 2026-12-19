import { useEffect, useState } from 'react'
import { m, useMotionValue, useSpring } from 'motion/react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const INTERACTIVE = 'a, button, [role="button"], input, select, textarea, label, summary'

/**
 * Cursor complementario (opcional): un anillo que sigue al puntero con un leve retraso
 * y crece sobre elementos interactivos.
 * - El cursor nativo NO se oculta: el anillo acompaña, no sustituye (no dificulta la navegación).
 * - Solo con ratón/trackpad; desactivado en táctil y con movimiento reducido.
 * - pointer-events: none y aria-hidden: invisible para la interacción y los lectores de pantalla.
 */
export function CustomCursor() {
  const reducedMotion = useReducedMotion()
  const [enabled, setEnabled] = useState(false)
  const [hovering, setHovering] = useState(false)
  const [visible, setVisible] = useState(false)

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.6 })
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.6 })

  useEffect(() => {
    const mql = window.matchMedia('(hover: hover) and (pointer: fine)')
    const update = () => setEnabled(mql.matches && !reducedMotion)
    update()
    mql.addEventListener('change', update)
    return () => mql.removeEventListener('change', update)
  }, [reducedMotion])

  useEffect(() => {
    if (!enabled) return
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      x.set(e.clientX)
      y.set(e.clientY)
      setVisible(true)
      setHovering(!!(e.target as Element | null)?.closest?.(INTERACTIVE))
    }
    const onLeave = () => setVisible(false)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [enabled, x, y])

  if (!enabled) return null

  return (
    <m.div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[90] rounded-full border border-fg/50"
      style={{ x: sx, y: sy, translateX: '-50%', translateY: '-50%' }}
      initial={false}
      animate={{
        width: hovering ? 52 : 28,
        height: hovering ? 52 : 28,
        opacity: visible ? 1 : 0,
        backgroundColor: hovering ? 'rgba(255, 180, 84, 0.12)' : 'rgba(255, 180, 84, 0)',
        borderColor: hovering ? 'rgba(255, 180, 84, 0.6)' : 'rgba(245, 245, 247, 0.4)',
      }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
    />
  )
}
