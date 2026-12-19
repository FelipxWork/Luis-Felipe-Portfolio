import { useEffect, useState, type ReactNode } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { gsap, ScrollTrigger } from './gsap'
import { LenisContext } from './lenisContext'
import { useReducedMotion } from '@/hooks/useReducedMotion'

/**
 * Desplazamiento suave con Lenis, sincronizado con GSAP ScrollTrigger.
 * - Solo con puntero fino (ratón/trackpad): en táctil se mantiene el scroll nativo del sistema.
 * - Desactivado con prefers-reduced-motion.
 * - No bloquea el scroll nativo: teclado, barra de desplazamiento y lectores de pantalla siguen funcionando.
 * - Un solo bucle: el ticker de GSAP mueve a Lenis (autoRaf: false).
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion()
  const [lenis, setLenis] = useState<Lenis | null>(null)

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (reducedMotion || !finePointer) return

    const instance = new Lenis({
      lerp: 0.1,
      autoRaf: false,
      // Sin `anchors`: los #anclas los resuelve solo useHashScroll (un único responsable evita
      // dos desplazamientos compitiendo; todos los enlaces internos son <Link> de React Router).
      stopInertiaOnNavigate: true,
    })
    instance.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => instance.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    // La instancia es un sistema externo creado aquí; el estado solo la publica en el contexto.
    // oxlint-disable-next-line react/set-state-in-effect
    setLenis(instance)

    return () => {
      gsap.ticker.remove(tick)
      gsap.ticker.lagSmoothing(500, 33) // valores por defecto de GSAP
      instance.destroy()
      setLenis(null)
    }
  }, [reducedMotion])

  return <LenisContext value={lenis}>{children}</LenisContext>
}
