import { useEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router'
import { scrollToElement, useLenis } from '@/animations/lenisContext'

/**
 * React Router no desplaza a los anclas (#id) al navegar. Este hook lo hace
 * cuando cambia el hash, también al llegar desde otra ruta (p. ej. /projects/x → /#contact).
 * - Carga inicial con #hash: salto directo (sin animar mientras Lenis se inicia).
 * - Navegaciones posteriores: desplazamiento suave (Lenis si está activo).
 * Debe usarse dentro de <SmoothScroll>.
 */
export function useHashScroll() {
  const { pathname, hash, key } = useLocation()
  const navigationType = useNavigationType()
  const lenis = useLenis()
  const lenisRef = useRef(lenis)
  const firstRun = useRef(true)

  useEffect(() => {
    lenisRef.current = lenis
  }, [lenis])

  useEffect(() => {
    const instant = firstRun.current
    firstRun.current = false
    // Atrás/adelante: la posición la restaura ScrollRestoration (donde estaba el usuario), no el ancla.
    if (!hash || (!instant && navigationType === 'POP')) return
    const id = decodeURIComponent(hash.slice(1))
    // Espera un frame para que la ruta nueva haya pintado su contenido.
    const frame = requestAnimationFrame(() => {
      const el = document.getElementById(id)
      if (el) scrollToElement(lenisRef.current, el, { instant })
    })
    return () => cancelAnimationFrame(frame)
  }, [pathname, hash, key, navigationType])
}
