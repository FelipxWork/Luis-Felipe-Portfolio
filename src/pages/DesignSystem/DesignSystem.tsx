import { ArrowLeft, ArrowUpRight, Code2, Database, Workflow } from 'lucide-react'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Tag } from '@/components/ui/Tag'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { LanguageSwitcher } from '@/components/LanguageSwitcher/LanguageSwitcher'

/**
 * Guía de estilos — SOLO en desarrollo (la ruta no existe en la build de producción).
 * Sirve para revisar tokens y componentes aislados.
 */
const colors = [
  ['bg', '#08090D'],
  ['bg-2', '#101116'],
  ['surface', '#171920'],
  ['surface-2', '#1E2029'],
  ['fg', '#F5F5F7'],
  ['fg-muted', '#9295A1'],
  ['violet', '#8B5CF6'],
  ['blue', '#5685FF'],
] as const

const swatch: Record<(typeof colors)[number][0], string> = {
  bg: 'bg-bg',
  'bg-2': 'bg-bg-2',
  surface: 'bg-surface',
  'surface-2': 'bg-surface-2',
  fg: 'bg-fg',
  'fg-muted': 'bg-fg-muted',
  violet: 'bg-amber',
  blue: 'bg-cyan',
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line py-14">
      <h2 className="mb-8 font-sans text-sm font-semibold text-fg-muted">{title}</h2>
      {children}
    </section>
  )
}

export default function DesignSystem() {
  useDocumentMeta('Design system — dev', undefined, { noindex: true })

  return (
    <div className="container-site pt-32 pb-24">
      <meta name="robots" content="noindex" />
      <h1 className="text-h1">Sistema de diseño</h1>
      <p className="mt-4 max-w-xl text-lede text-fg-muted">Tokens y componentes base del portafolio. Página solo de desarrollo.</p>

      <Block title="Color">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {colors.map(([name, hex]) => (
            <div key={name}>
              <div className={`h-20 rounded-card border border-line ${swatch[name]}`} />
              <p className="mt-2 text-sm">{name}</p>
              <p className="text-xs text-fg-muted">{hex}</p>
            </div>
          ))}
        </div>
      </Block>

      <Block title="Tipografía — Bricolage Grotesque / Manrope">
        <div className="space-y-6">
          <p className="type-display">Display</p>
          <p className="font-display text-h1">Heading 1 — Sistemas reales</p>
          <p className="font-display text-h2">Heading 2 — Proyectos seleccionados</p>
          <p className="font-display text-h3">Heading 3 — EQUIPBIO LIMA</p>
          <p className="max-w-2xl text-lede text-fg-muted">
            Lede — Construyo soluciones digitales que transforman ideas en experiencias y sistemas reales.
          </p>
          <p className="max-w-[68ch]">
            Body — Texto de párrafo en Manrope a 16 px con interlineado 1.6 y una medida máxima de unos 68 caracteres
            para mantener la lectura cómoda en pantallas grandes.
          </p>
        </div>
      </Block>

      <Block title="Botones">
        <div className="flex flex-wrap items-center gap-3">
          <Button size="lg">Ver proyectos</Button>
          <Button size="lg" variant="secondary">
            Contactar
          </Button>
          <Button>Primario md</Button>
          <Button variant="secondary" icon={<ArrowUpRight size={16} />}>
            Ver demo
          </Button>
          <Button variant="ghost" icon={<ArrowLeft size={16} />} iconPosition="start">
            Volver
          </Button>
          <Button disabled>Deshabilitado</Button>
        </div>
      </Block>

      <Block title="Tarjetas">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            [Code2, 'Aplicaciones web'],
            [Database, 'Sistemas administrativos'],
            [Workflow, 'Automatización'],
          ].map(([Icon, label]) => {
            const I = Icon as typeof Code2
            return (
              <Card key={label as string} interactive>
                <I size={22} aria-hidden="true" className="text-amber" />
                <h3 className="mt-10 text-h3">{label as string}</h3>
                <p className="mt-2 text-fg-muted">Tarjeta interactiva con reflejo que sigue al cursor.</p>
              </Card>
            )
          })}
        </div>
        <Card size="panel" className="mt-5">
          <h3 className="text-h2">Panel</h3>
          <p className="mt-3 max-w-lg text-fg-muted">Superficie grande con radio mayor, para bloques destacados.</p>
        </Card>
      </Block>

      <Block title="Etiquetas, estado e idioma">
        <div className="flex flex-wrap items-center gap-3">
          <Tag>PHP</Tag>
          <Tag>MySQL</Tag>
          <Tag icon={<Code2 size={12} />}>JavaScript</Tag>
        </div>
        <div className="mt-6 flex flex-wrap gap-6">
          <StatusBadge status="completed" />
          <StatusBadge status="in-progress" />
          <StatusBadge status="paused" />
          <StatusBadge status={null} />
        </div>
        <div className="mt-6">
          <LanguageSwitcher />
        </div>
      </Block>
    </div>
  )
}
