import { useRef, type ReactNode } from 'react'
import { MOTION_OK, gsap, useGSAP } from '@/animations/gsap'

/**
 * Título que sube desde una máscara al entrar en pantalla (una sola vez).
 * Se usa solo en los títulos de sección: un único patrón repetido, no efectos dispersos.
 * El texto sigue siendo un nodo normal (sin dividir), así React puede cambiar el idioma sin conflictos.
 * Con movimiento reducido no se anima.
 */
export function RevealText({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.from('[data-reveal-inner]', {
          yPercent: 110,
          duration: 1.2,
          scrollTrigger: { trigger: ref.current, start: 'top 88%', once: true },
        })
      })
    },
    { scope: ref },
  )

  return (
    // Relleno + margen negativo: la máscara no recorta descendentes (g, p, y).
    <span ref={ref} className="-mb-[0.12em] block overflow-hidden pb-[0.12em]">
      <span data-reveal-inner className="block">
        {children}
      </span>
    </span>
  )
}
