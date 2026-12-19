import { createContext, useContext } from 'react'
import type Lenis from 'lenis'

/** Instancia de Lenis, o null cuando el scroll es nativo (táctil, movimiento reducido). */
export const LenisContext = createContext<Lenis | null>(null)

export const useLenis = () => useContext(LenisContext)

/**
 * Desplaza a un elemento usando Lenis si está activo; si no, con scroll nativo.
 * El espacio para el header lo da solo `scroll-margin-top` ([id] en global.css): tanto el navegador
 * como Lenis (scrollTo descuenta scroll-margin) lo respetan. No sumar otro offset aquí.
 */
export function scrollToElement(lenis: Lenis | null, el: HTMLElement, { instant = false } = {}) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (lenis) {
    // Tras cambiar de página, Lenis aún conserva la altura de la anterior y recortaría el destino:
    // se recalculan sus dimensiones antes de desplazar.
    lenis.resize()
    lenis.scrollTo(el, { immediate: instant || reduce, duration: 1.2 })
    return
  }
  el.scrollIntoView({ behavior: instant || reduce ? 'auto' : 'smooth', block: 'start' })
}
