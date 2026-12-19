import { AppWindow, Boxes, Code2, LayoutDashboard, ReceiptText, Sparkles, Store, Workflow, type LucideIcon } from 'lucide-react'
import { useI18n } from '@/i18n/context'
import { services } from '@/data/services'
import { Section } from '@/components/ui/Section'

const icons: Record<(typeof services)[number]['icon'], LucideIcon> = {
  AppWindow,
  LayoutDashboard,
  Boxes,
  ReceiptText,
  Workflow,
  Sparkles,
  Code2,
  Store,
}

/**
 * Servicios en dos columnas de filas (no una cuadrícula de tarjetas iguales):
 *   ícono · título
 *          descripción
 *          ─ beneficio
 * Microinteracción: al pasar el cursor el ícono toma el acento y la fila se ilumina.
 */
export function Services() {
  const { t } = useI18n()

  return (
    <Section id="services" title={t.services.title} intro={<p>{t.services.intro}</p>} className="border-t border-line">
      <ul className="grid border-t border-line md:grid-cols-2">
        {services.map(({ id, icon }, i) => {
          const Icon = icons[icon]
          const item = t.services.items[id]
          return (
            <li
              key={id}
              className={`group/service grid grid-cols-[2.5rem_1fr] gap-x-4 border-b border-line py-8 transition-colors duration-500 hover:bg-white/[0.02] md:px-6 md:py-10 ${
                i % 2 === 0 ? 'md:border-r' : ''
              }`}
            >
              <span className="flex size-10 items-center justify-center rounded-control border border-line text-fg-muted transition-colors duration-500 group-hover/service:border-amber/40 group-hover/service:text-amber">
                <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-h3">{item.title}</h3>
                <p className="mt-3 max-w-[48ch] text-fg-muted">{item.description}</p>
                <p className="mt-4 flex max-w-[48ch] gap-3 text-[0.9375rem] text-fg">
                  <span aria-hidden="true" className="mt-[0.7em] h-px w-5 shrink-0 bg-fg-muted/60" />
                  {item.benefit}
                </p>
              </div>
            </li>
          )
        })}
      </ul>
    </Section>
  )
}
