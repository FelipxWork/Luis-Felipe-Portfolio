import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { animate, m, useMotionTemplate, useMotionValue, useTransform } from 'motion/react'
import { useLenis } from '@/animations/lenisContext'

const EASE = [0.16, 1, 0.3, 1] as const
const SWEEP = [0.76, 0, 0.24, 1] as const

/**
 * Apertura (una vez por sesión, nunca con movimiento reducido).
 * 1. El nombre se traza en contorno, como en una prueba de imprenta.
 * 2. Un círculo de luz ámbar entra desde la izquierda y rellena las letras.
 * 3. La luz se abre desde el centro como un agujero hacia el hero.
 * Cualquier tecla o clic la salta. Mientras está, la página no se desplaza.
 */
export function HeroSplash({ onOpen }: { onOpen: () => void }) {
  const lenis = useLenis()
  const [tracing, setTracing] = useState(false)
  const [done, setDone] = useState(false)
  const opened = useRef(false)
  const wipeId = useId()
  const floodId = useId()
  const hole = useMotionValue(0)
  const edge = useTransform(hole, (v) => v - 1)
  const mask = useMotionTemplate`radial-gradient(circle ${hole}px at 50% 50%, transparent ${edge}px, #000 ${hole}px)`

  const open = useCallback(() => {
    if (opened.current) return
    opened.current = true
    onOpen()
    const radius = Math.hypot(window.innerWidth, window.innerHeight) / 2 + 24
    animate(hole, radius, { duration: 0.85, ease: SWEEP }).then(() => setDone(true))
  }, [hole, onOpen])

  // Espera a la fuente (como mucho 1,2 s) para trazar las letras reales.
  useEffect(() => {
    let active = true
    const timeout = new Promise((r) => window.setTimeout(r, 1200))
    Promise.race([document.fonts.ready, timeout]).then(() => {
      if (active) setTracing(true)
    })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!tracing) return
    const id = window.setTimeout(open, 1500)
    return () => window.clearTimeout(id)
  }, [tracing, open])

  useEffect(() => {
    if (done) return
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = 'hidden'
    lenis?.stop()
    window.addEventListener('keydown', open)
    return () => {
      html.style.overflow = prev
      lenis?.start()
      window.removeEventListener('keydown', open)
    }
  }, [done, open, lenis])

  if (done) return null

  const lines = (
    <>
      <text x={500} y={218} fontSize={190} fill="var(--color-amber)">
        LUIS FELIPE
      </text>
      <text x={500} y={420} fontSize={230} fill="var(--color-fg)">
        PEÑA
      </text>
    </>
  )

  return (
    <m.div
      aria-hidden="true"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-bg"
      style={{ maskImage: mask, WebkitMaskImage: mask }}
      onPointerDown={open}
    >
      <svg viewBox="0 40 1000 400" className="hero-splash-name">
        <defs>
          <clipPath id={wipeId}>
            <m.rect
              x={0}
              y={0}
              width={1000}
              height={480}
              style={{ originX: 0 }}
              initial={{ scaleX: 0 }}
              animate={tracing ? { scaleX: 1 } : undefined}
              transition={{ delay: 0.1, duration: 0.75, ease: EASE }}
            />
          </clipPath>
          <clipPath id={floodId}>
            <m.circle
              cx={0}
              cy={240}
              r={70}
              initial={{ x: -260, scale: 1 }}
              animate={tracing ? { x: 500, scale: 11 } : undefined}
              transition={{ delay: 0.7, duration: 0.65, ease: SWEEP }}
            />
          </clipPath>
        </defs>
        <g clipPath={`url(#${wipeId})`} filter="url(#hero-ink-outline)" textAnchor="middle">
          {lines}
        </g>
        <g clipPath={`url(#${floodId})`} textAnchor="middle">
          {lines}
        </g>
      </svg>
    </m.div>
  )
}
