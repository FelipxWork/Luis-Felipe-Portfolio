import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import {
  animate,
  m,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionStyle,
  type Transition,
} from 'motion/react'
import { useI18n } from '@/i18n/context'
import { InkLink } from '@/components/ui/InkLink'
import { HeroVisual } from '@/three/Scene/HeroVisual'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { HeroSplash } from './HeroSplash'
import { HeroTerminal } from './HeroTerminal'
import './hero.css'

const EASE = [0.16, 1, 0.3, 1] as const
const SPLASH_KEY = 'lfp.splash'
const DEPTH_SPRING = { stiffness: 50, damping: 18, mass: 0.9 }
const SPOT_SPRING = { stiffness: 380, damping: 36, mass: 0.6 }
const SPOT_RADIUS = 150

/** Cada revelado: la curva compartida desde su retraso, o inmediato con movimiento reducido. */
const reveal = (reduce: boolean, delay: number, duration = 1): Transition =>
  reduce ? { duration: 0 } : { delay, duration, ease: EASE }

/** Cada línea entra "escrita" desde arriba; el recorte final se sale de los bordes para no cortar nada. */
const WRITTEN = {
  hidden: { opacity: 0, transform: 'translateY(0.45em)', clipPath: 'inset(0% 0% 100% 0%)' },
  shown: { opacity: 1, transform: 'translateY(0em)', clipPath: 'inset(-20% -5% -35% -5%)' },
}

function useMedia(query: string) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mql = window.matchMedia(query)
    const update = () => setMatch(mql.matches)
    mql.addEventListener('change', update)
    return () => mql.removeEventListener('change', update)
  }, [query])
  return match
}

/** Palabra partida en letras: cada una sube (o baja) dentro de su máscara, escalonada. */
function Letters({
  text,
  delay,
  from,
  reverse = false,
  started,
  reduce,
}: {
  text: string
  delay: number
  from: 'below' | 'above'
  reverse?: boolean
  started: boolean
  reduce: boolean
}) {
  const letters = [...text]
  const offset = from === 'below' ? '105%' : '-105%'
  return (
    <span className="inline-block whitespace-nowrap">
      {letters.map((ch, i) => {
        const order = reverse ? letters.length - 1 - i : i
        return (
          <span key={i} className="hero-letter">
            <m.span
              className="inline-block"
              initial={{ transform: `translateY(${offset})` }}
              animate={started ? { transform: 'translateY(0%)' } : undefined}
              transition={reveal(reduce, delay + order * 0.05, 1.05)}
            >
              {ch === ' ' ? ' ' : ch}
            </m.span>
          </span>
        )
      })}
    </span>
  )
}

/**
 * Hero editorial.
 * - Apertura (una vez por sesión): el nombre se traza y se rellena; luego se abre hacia el hero.
 * - El nombre llena el ancho: LUIS FELIPE en ámbar sube letra a letra; PEÑA baja de derecha a izquierda.
 * - Escena 3D en el lugar del retrato, por delante del nombre.
 * - Con ratón: las capas se separan en profundidad y un foco circular muestra el nombre en contorno.
 * - Terminal que escribe funcionalidades reales de los proyectos.
 * Todo respeta prefers-reduced-motion (sin apertura, sin escritura, estado final directo).
 */
export function Hero() {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const finePointer = useMedia('(hover: hover) and (pointer: fine)')
  const desktop = useMedia('(min-width: 1024px)')

  const [splash] = useState(() => !reduce && !sessionStorage.getItem(SPLASH_KEY))
  const [opened, setOpened] = useState(false)
  const started = opened || !splash || reduce
  const [spotReady, setSpotReady] = useState(false)

  const stageRef = useRef<HTMLDivElement>(null)
  const spotOpen = useRef(false)

  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const dx = useSpring(px, DEPTH_SPRING)
  const dy = useSpring(py, DEPTH_SPRING)
  const firstX = useTransform(dx, (v) => v * -6)
  const firstY = useTransform(dy, (v) => v * -2.4)
  const lastX = useTransform(dx, (v) => v * -10)
  const lastY = useTransform(dy, (v) => v * -3)
  const visualX = useTransform(dx, (v) => v * 16)

  const sx = useMotionValue(0)
  const sy = useMotionValue(0)
  const sr = useMotionValue(0)
  const scx = useSpring(sx, SPOT_SPRING)
  const scy = useSpring(sy, SPOT_SPRING)
  const spotX = useMotionTemplate`${scx}px`
  const spotY = useMotionTemplate`${scy}px`
  const spotR = useMotionTemplate`${sr}px`
  const spotStyle = { '--spot-x': spotX, '--spot-y': spotY, '--spot-r': spotR } as MotionStyle

  const depthActive = finePointer && !reduce
  const spotActive = depthActive && desktop && spotReady

  useEffect(() => {
    if (!started) return
    const id = window.setTimeout(() => setSpotReady(true), 2100)
    return () => window.clearTimeout(id)
  }, [started])

  const handleOpen = useCallback(() => {
    sessionStorage.setItem(SPLASH_KEY, '1')
    setOpened(true)
  }, [])

  const onMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (!depthActive) return
    px.set((e.clientX / window.innerWidth) * 2 - 1)
    py.set((e.clientY / window.innerHeight) * 2 - 1)
    if (!spotActive || !stageRef.current) return
    const rect = stageRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    if (!spotOpen.current) {
      spotOpen.current = true
      if (sr.get() < 1) {
        scx.jump(x)
        scy.jump(y)
      }
      animate(sr, SPOT_RADIUS, { duration: 0.6, ease: EASE })
    }
    sx.set(x)
    sy.set(y)
  }

  const onLeave = () => {
    px.set(0)
    py.set(0)
    spotOpen.current = false
    animate(sr, 0, { duration: 0.45, ease: EASE })
  }

  const intro = 0.8

  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="grain relative isolate overflow-hidden"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      {/* Contorno de 2 px construido desde la silueta de cada letra (sin trazos internos). */}
      <svg width="0" height="0" aria-hidden="true" focusable="false" className="absolute">
        <filter id="hero-ink-outline">
          <feMorphology in="SourceAlpha" operator="erode" radius="2" result="inside" />
          <feComposite in="SourceGraphic" in2="inside" operator="out" />
        </filter>
      </svg>

      {splash && !reduce && <HeroSplash onOpen={handleOpen} />}

      <div className="container-site flex min-h-dvh flex-col pt-24 pb-10 md:pt-28 md:pb-14">
        <m.div ref={stageRef} className="hero-stage" style={spotStyle}>
          <m.div
            className="hero-visual"
            style={{ x: visualX }}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={started ? { opacity: 1, scale: 1 } : undefined}
            transition={reveal(reduce, 0.4, 1.4)}
          >
            <HeroVisual className="size-full" />
          </m.div>

          <div className={spotActive ? 'hero-layer hero-spot-base' : 'hero-layer'}>
            <h1 id="hero-title" className="hero-name">
              <span className="sr-only">Luis Felipe Peña</span>
              <m.span aria-hidden="true" className="hero-name-first" style={{ x: firstX, y: firstY }}>
                <Letters text="Luis Felipe" delay={0.1} from="below" started={started} reduce={reduce} />
              </m.span>
              <m.span aria-hidden="true" className="hero-name-last" style={{ x: lastX, y: lastY }}>
                <Letters text="Peña" delay={0.3} from="above" reverse started={started} reduce={reduce} />
              </m.span>
            </h1>
          </div>

          {spotActive && (
            <div aria-hidden="true" className="hero-layer-ink hero-spot-ink">
              <div className="hero-name hero-outline">
                <m.span className="hero-name-first" style={{ x: firstX, y: firstY }}>
                  Luis{' '}Felipe
                </m.span>
                <m.span className="hero-name-last" style={{ x: lastX, y: lastY }}>
                  Peña
                </m.span>
              </div>
            </div>
          )}
        </m.div>

        <div className="relative z-[2] mt-10 grid gap-10 md:mt-auto md:grid-cols-12 md:gap-6 md:pt-12">
          <div className="md:col-span-6 lg:col-span-5">
            <m.p
              className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-fg-muted"
              initial={WRITTEN.hidden}
              animate={started ? WRITTEN.shown : undefined}
              transition={reveal(reduce, intro, 0.9)}
            >
              {t.hero.roles.map((role, i) => (
                <span key={role} className="inline-flex items-center gap-2">
                  {i > 0 && (
                    <span aria-hidden="true" className="text-amber">
                      /
                    </span>
                  )}
                  {role}
                </span>
              ))}
            </m.p>
            <p className="mt-4 font-display text-h3 font-semibold">
              {t.hero.headline.map((line, i) => (
                <m.span
                  key={line}
                  className="block"
                  initial={WRITTEN.hidden}
                  animate={started ? WRITTEN.shown : undefined}
                  transition={reveal(reduce, intro + 0.1 + i * 0.09, 1)}
                >
                  {line}
                </m.span>
              ))}
            </p>
            <m.hr
              className="mt-6 h-0.5 w-14 origin-left border-0 bg-amber"
              initial={{ transform: 'scaleX(0)' }}
              animate={started ? { transform: 'scaleX(1)' } : undefined}
              transition={reveal(reduce, intro + 0.45, 0.9)}
            />
            <m.p
              className="mt-6 max-w-[42ch] text-fg-muted"
              initial={{ opacity: 0, transform: 'translateY(10px)' }}
              animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
              transition={reveal(reduce, intro + 0.55, 0.9)}
            >
              {t.hero.tagline}
            </m.p>
            <m.div
              className="mt-8 flex flex-wrap gap-3"
              initial={{ opacity: 0, transform: 'translateY(10px)' }}
              animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
              transition={reveal(reduce, intro + 0.7, 0.9)}
            >
              <InkLink to={{ pathname: '/', hash: '#projects' }} label={t.hero.ctaProjects} />
              <InkLink to={{ pathname: '/', hash: '#contact' }} label={t.hero.ctaContact} diagonal />
            </m.div>
          </div>

          <m.div
            className="md:col-span-6 md:col-start-7 md:self-end lg:col-span-5 lg:col-start-8"
            initial={{ clipPath: 'inset(0% 0% 0% 100%)' }}
            animate={started ? { clipPath: 'inset(-10% -10% -10% -10%)' } : undefined}
            transition={reveal(reduce, 0.7, 1.15)}
          >
            <p className="mb-3 flex items-center gap-2 font-mono text-xs text-fg-muted">
              <span aria-hidden="true" className="hero-live" />
              {t.hero.status}
              <span aria-hidden="true" className="text-amber">
                ·
              </span>
              <span className="text-fg">KYZENT DENTAL</span>
            </p>
            <HeroTerminal started={started} />
          </m.div>
        </div>
      </div>
    </section>
  )
}
