import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { LazyMotion, MotionConfig, m } from 'motion/react'
import { useI18n } from '@/i18n/context'
import { useHashScroll } from '@/hooks/useHashScroll'
import { SmoothScroll } from '@/animations/SmoothScroll'
import { Navbar } from '@/components/Navbar/Navbar'
import { Footer } from '@/components/Footer/Footer'
import { CustomCursor } from '@/components/CustomCursor/CustomCursor'

// Las funciones de animación de Motion se cargan en un chunk aparte (menos JS inicial).
const loadMotionFeatures = () => import('@/animations/motionFeatures').then((mod) => mod.default)

/**
 * Scroll de la primera entrada (React Router le da siempre key "default"; aquí se guarda como "default:<url>").
 * Como el navegador: recargar o volver con atrás/adelante restaura la posición; una visita nueva
 * (enlace, URL escrita) empieza arriba o en su #ancla. Para eso, en una visita nueva se borra la
 * posición que esa pestaña guardó antes para la misma URL. Se ejecuta antes de montar ScrollRestoration.
 */
const SCROLL_STORAGE_KEY = 'react-router-scroll-positions' // clave que usa React Router en sessionStorage
const firstEntryKey = (pathname: string, hash: string) => `default:${pathname}${hash}`
try {
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  if (nav?.type === 'navigate') {
    const saved = JSON.parse(sessionStorage.getItem(SCROLL_STORAGE_KEY) ?? '{}') as Record<string, number>
    delete saved[firstEntryKey(location.pathname, location.hash)]
    sessionStorage.setItem(SCROLL_STORAGE_KEY, JSON.stringify(saved))
  }
} catch {
  // sessionStorage no disponible (modo privado estricto): React Router funciona igual sin restauración.
}

export function Layout() {
  return (
    // reducedMotion="user": Motion desactiva transformaciones si el sistema pide reducir movimiento.
    <MotionConfig reducedMotion="user">
      <LazyMotion features={loadMotionFeatures} strict>
        <SmoothScroll>
          <Shell />
        </SmoothScroll>
      </LazyMotion>
    </MotionConfig>
  )
}

/** Contenido del layout: dentro de SmoothScroll para poder usar Lenis (anclas). */
function Shell() {
  const { t } = useI18n()
  const { pathname, hash, key } = useLocation()
  useHashScroll()

  // Transición de ruta: solo entrada (sin salida), para no interferir con la restauración del scroll.
  // No se anima en la primera carga (de eso se encarga el Hero) ni al ir a una #sección: el
  // desplazamiento vertical de la entrada falsearía la posición de destino.
  const animateEntry = key !== 'default' && !hash

  return (
    <>
      <div id="top" />
      <a href="#main" className="skip-link">
        {t.a11y.skipToContent}
      </a>
      <Navbar />
      <m.main
        key={pathname}
        id="main"
        tabIndex={-1}
        className="outline-none"
        initial={animateEntry ? { opacity: 0, y: 16 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        <Outlet />
      </m.main>
      <Footer />
      <CustomCursor />
      {/* Clave por entrada del historial: atrás/adelante restauran; un enlace nuevo empieza arriba o en su #ancla. */}
      <ScrollRestoration
        getKey={(location) =>
          location.key === 'default' ? firstEntryKey(location.pathname, location.hash) : location.key
        }
      />
    </>
  )
}
