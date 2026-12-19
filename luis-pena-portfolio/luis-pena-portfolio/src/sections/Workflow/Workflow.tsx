import { useRef } from 'react'
import { useI18n } from '@/i18n/context'
import { Section } from '@/components/ui/Section'
import { MOTION_OK, gsap, useGSAP } from '@/animations/gsap'

/**
 * Proceso — línea de tiempo vertical. Es una secuencia real, por eso lleva numeración.
 * La línea de progreso (`data-progress`) se llena al ritmo del scroll (GSAP ScrollTrigger, scrub)
 * y cada paso se ilumina cuando la línea lo alcanza.
 * Con movimiento reducido, la línea se muestra completa y estática.
 *   01 ●── Título
 *      │   descripción
 *   02 ●── …
 */
export function Workflow() {
  const { t } = useI18n()
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          '[data-progress]',
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: { trigger: root.current, start: 'top 65%', end: 'bottom 65%', scrub: 0.6 },
          },
        )
        gsap.utils.toArray<HTMLElement>('[data-step]').forEach((step) => {
          gsap.to(step.querySelector('[data-dot]'), {
            borderColor: 'var(--color-amber)',
            backgroundColor: 'var(--color-amber)',
            duration: 0.4,
            ease: 'power2.out',
            scrollTrigger: { trigger: step, start: 'top 65%', toggleActions: 'play none none reverse' },
          })
        })
      })
    },
    // Los pasos se vuelven a montar al cambiar de idioma (key = título): se rehacen los disparadores.
    { scope: root, dependencies: [t], revertOnUpdate: true },
  )

  return (
    <Section id="workflow" title={t.workflow.title} intro={<p>{t.workflow.intro}</p>} className="border-t border-line">
      <div ref={root} className="relative">
        <div aria-hidden="true" className="absolute top-2 bottom-2 left-[0.4375rem] w-px bg-line md:left-[calc(25%+0.4375rem)]">
          <div data-progress className="h-full w-full origin-top bg-gradient-to-b from-amber to-cyan" />
        </div>
        <ol className="grid md:grid-cols-12">
          {t.workflow.steps.map((step, i) => (
            <li
              key={step.title}
              data-step
              className="relative grid gap-2 pb-12 pl-10 last:pb-0 md:col-span-12 md:grid-cols-12 md:gap-6 md:pl-0"
            >
              <span
                aria-hidden="true"
                data-dot
                className="absolute top-2 left-0 size-[0.9375rem] rounded-full border border-line-strong bg-bg md:left-[calc(25%)]"
              />
              <span className="font-display text-h3 text-fg-muted tabular-nums md:col-span-2 md:text-right">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="md:col-span-7 md:col-start-5">
                <h3 className="text-h3">{step.title}</h3>
                <p className="mt-2 max-w-[56ch] text-fg-muted">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  )
}
