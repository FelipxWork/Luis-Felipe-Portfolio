import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, m } from 'motion/react'
import { X } from 'lucide-react'
import { useI18n } from '@/i18n/context'
import { SECTION_IDS } from '@/data/sections'
import { cn } from '@/lib/cn'
import { LanguageSwitcher } from '@/components/LanguageSwitcher/LanguageSwitcher'
import { useLenis } from '@/animations/lenisContext'

interface MobileMenuProps {
  open: boolean
  onClose: () => void
  active: string | null
}

const EASE = [0.16, 1, 0.3, 1] as const

/**
 * Menú a pantalla completa para móvil/tablet. Animado con Motion (microinteracción de componente).
 * Accesibilidad: diálogo modal, foco atrapado, Esc para cerrar, foco devuelto al botón que lo abrió,
 * scroll del documento bloqueado mientras está abierto.
 */
export function MobileMenu({ open, onClose, active }: MobileMenuProps) {
  const { t } = useI18n()
  const panelRef = useRef<HTMLDivElement>(null)
  const lenis = useLenis()

  // Lenis ignora overflow:hidden del body: hay que detenerlo explícitamente mientras el menú está abierto.
  useEffect(() => {
    if (!open || !lenis) return
    lenis.stop()
    return () => lenis.start()
  }, [open, lenis])

  useEffect(() => {
    if (!open) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'

    const focusables = () =>
      Array.from(panelRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? [])

    // Foco inicial en el primer enlace tras montar el panel.
    const frame = requestAnimationFrame(() => focusables()[1]?.focus())

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key !== 'Tab') return
      const items = focusables()
      const first = items[0]
      const last = items[items.length - 1]
      if (!first || !last) return
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = overflow
      previouslyFocused?.focus()
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <m.div
          ref={panelRef}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label={t.a11y.mainNav}
          className="fixed inset-0 z-[60] flex flex-col bg-bg lg:hidden"
          initial={{ clipPath: 'inset(0 0 100% 0)' }}
          animate={{ clipPath: 'inset(0 0 0% 0)' }}
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <div className="container-site flex h-18 items-center justify-end">
            <button
              type="button"
              onClick={onClose}
              aria-label={t.a11y.closeMenu}
              className="inline-flex size-11 items-center justify-center rounded-full border border-line text-fg"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <nav aria-label={t.a11y.mainNav} className="container-site flex flex-1 flex-col justify-center pb-16">
            <ul className="flex flex-col gap-1">
              {SECTION_IDS.map((id, i) => (
                <m.li
                  key={id}
                  className="overflow-hidden"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: EASE, delay: 0.15 + i * 0.05 }}
                >
                  <Link
                    to={{ pathname: '/', hash: `#${id}` }}
                    onClick={onClose}
                    aria-current={active === id ? 'location' : undefined}
                    className={cn(
                      'block py-2 font-display text-[clamp(2.25rem,9vw,3.5rem)] leading-[1.05] font-semibold tracking-[-0.03em] [font-stretch:85%]',
                      active === id ? 'text-fg' : 'text-fg-muted active:text-fg',
                    )}
                  >
                    {t.nav[id]}
                  </Link>
                </m.li>
              ))}
            </ul>
          </nav>
          <div className="container-site border-t border-line py-6">
            <LanguageSwitcher />
          </div>
        </m.div>
      )}
    </AnimatePresence>
  )
}
