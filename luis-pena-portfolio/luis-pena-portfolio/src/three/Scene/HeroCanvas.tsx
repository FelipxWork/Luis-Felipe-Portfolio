import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { cn } from '@/lib/cn'
import { createHeroScene } from './HeroScene'

/**
 * Escena 3D del Hero. Se importa con React.lazy (chunk propio con Three.js).
 * - El <canvas> se crea dentro del efecto y se elimina al limpiar: cada montaje tiene su propio
 *   contexto WebGL. (Reutilizar un canvas tras forceContextLoss() lo deja sin contexto, p. ej. con
 *   el doble montaje de StrictMode o al cambiar reduced motion.)
 * - Aparece con un fundido cuando el primer fotograma está listo; el contenedor ya tiene tamaño (sin CLS).
 * - Se pausa cuando sale de la pantalla.
 */
export default function HeroCanvas({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    const canvas = document.createElement('canvas')
    canvas.className = 'block size-full'
    host.appendChild(canvas)

    const lowPower =
      window.matchMedia('(max-width: 767px)').matches ||
      window.matchMedia('(pointer: coarse)').matches ||
      (navigator.hardwareConcurrency ?? 8) <= 4
    const interactive = window.matchMedia('(hover: hover) and (pointer: fine)').matches

    let handle: ReturnType<typeof createHeroScene> | null = null
    try {
      handle = createHeroScene(canvas, { lowPower, reducedMotion, interactive, onReady: () => setReady(true) })
    } catch {
      // WebGL no disponible o contexto rechazado: el Hero funciona igual sin la escena.
      canvas.remove()
      return
    }

    // Pausa el render cuando el Hero no está en pantalla.
    const observer = new IntersectionObserver(([entry]) => handle?.setActive(!!entry?.isIntersecting), {
      rootMargin: '100px',
    })
    observer.observe(host)

    return () => {
      observer.disconnect()
      handle?.dispose()
      canvas.remove()
      setReady(false)
    }
  }, [reducedMotion])

  return (
    <div
      ref={hostRef}
      className={cn(
        'size-full transition-opacity duration-[1400ms] ease-out-expo',
        ready ? 'opacity-100' : 'opacity-0',
        className,
      )}
    />
  )
}
