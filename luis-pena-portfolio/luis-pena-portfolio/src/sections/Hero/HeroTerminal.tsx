import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useI18n } from '@/i18n/context'
import { projects } from '@/data/projects'
import { useReducedMotion } from '@/hooks/useReducedMotion'

/** Qué funcionalidad (índice en `features`) se escribe de cada proyecto. Todas existen en el código. */
const PICKS: Record<string, number> = { kyzent: 2, 'equipbio-lima': 4, 'gallete-ka': 1, surtident: 3 }

/**
 * Terminal que escribe, una tras otra, funcionalidades reales de los proyectos (src/data/projects.ts).
 * - Se pausa fuera de pantalla o con la pestaña oculta.
 * - Con movimiento reducido muestra la primera línea completa, sin escribir.
 * - Los lectores de pantalla reciben la lista completa como texto (sr-only), no letra por letra.
 */
export function HeroTerminal({ started }: { started: boolean }) {
  const { t, locale } = useI18n()
  const reduce = useReducedMotion()
  const root = useRef<HTMLDivElement>(null)
  const [onScreen, setOnScreen] = useState(true)
  const [index, setIndex] = useState(0)
  const [typed, setTyped] = useState(0)

  const entries = useMemo(
    () =>
      projects.map((p) => ({
        slug: p.slug,
        name: p.name,
        text: p.features[PICKS[p.slug] ?? 0]?.[locale] ?? p.summary[locale],
      })),
    [locale],
  )
  const entry = entries[index] ?? entries[0] ?? { slug: '', name: '', text: '' }
  const text = entry.text
  const done = reduce || typed >= text.length

  useEffect(() => {
    const el = root.current
    if (!el) return
    let visible = true
    const update = () => setOnScreen(visible && !document.hidden)
    const io = new IntersectionObserver(([e]) => {
      visible = e?.isIntersecting ?? false
      update()
    })
    io.observe(el)
    document.addEventListener('visibilitychange', update)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  // Un paso cada vez: siguiente carácter o, terminada la línea, pausa y siguiente proyecto.
  useEffect(() => {
    if (!started || reduce || !onScreen) return
    if (typed < text.length) {
      const prev = text[typed - 1] ?? ''
      const id = window.setTimeout(() => setTyped((n) => n + 1), 26 + (/[,.;:]/.test(prev) ? 260 : 0))
      return () => window.clearTimeout(id)
    }
    const id = window.setTimeout(() => {
      setIndex((i) => (i + 1) % entries.length)
      setTyped(0)
    }, 2600)
    return () => window.clearTimeout(id)
  }, [started, reduce, onScreen, typed, text, entries.length])

  // Al cambiar de idioma se reinicia la línea actual.
  const [lastLocale, setLastLocale] = useState(locale)
  if (lastLocale !== locale) {
    setLastLocale(locale)
    setTyped(0)
  }

  const shown = reduce ? entry.text : entry.text.slice(0, typed)

  return (
    <div ref={root} className="surface overflow-hidden rounded-card">
      <ul className="sr-only" aria-label={t.hero.terminalLabel}>
        {entries.map((e) => (
          <li key={e.slug}>
            {e.name}: {e.text}
          </li>
        ))}
      </ul>
      <div aria-hidden="true">
        <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="ml-2 font-mono text-xs text-fg-muted">~/proyectos</span>
        </div>
        <div className="hero-term min-h-[9.5rem] px-4 py-3.5 md:min-h-[10.5rem]">
          <p className="text-fg-muted">
            <span className="text-mint">$</span> cat <span className="text-cyan">{entry.slug}</span>/
            {t.hero.terminalFile}
          </p>
          <p className="mt-1 text-fg">
            <span className="text-amber">›</span> {shown}
            {!reduce && !done && <span className="hero-term-caret" />}
          </p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-2.5 font-mono text-xs">
        <span className="text-fg-muted">
          {String(index + 1).padStart(2, '0')} / {String(entries.length).padStart(2, '0')}
        </span>
        <Link to={`/projects/${entry.slug}`} className="text-fg transition-colors hover:text-amber">
          {entry.name} ↗
        </Link>
      </div>
    </div>
  )
}
