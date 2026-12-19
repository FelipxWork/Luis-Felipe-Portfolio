import { useCallback, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { Menu } from 'lucide-react'
import { useI18n } from '@/i18n/context'
import { LanguageSwitcher } from '@/components/LanguageSwitcher/LanguageSwitcher'
import { SECTION_IDS } from '@/data/sections'
import { useActiveSection } from '@/hooks/useActiveSection'
import { useScrolled } from '@/hooks/useScrolled'
import { cn } from '@/lib/cn'
import { Monogram } from './Monogram'
import { MobileMenu } from './MobileMenu'

/**
 * Barra superior.
 * - Escritorio: navegación en una cápsula centrada con indicador de sección activa.
 * - Móvil/tablet (< lg): botón que abre un menú a pantalla completa.
 */
export function Navbar() {
  const { t } = useI18n()
  const { pathname } = useLocation()
  const isHome = pathname === '/'
  const scrolled = useScrolled()
  const active = useActiveSection(SECTION_IDS, isHome)
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  // Cierra el menú al cambiar de ruta (p. ej. con el botón Atrás del navegador).
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setMenuOpen(false)
  }

  return (
    <>
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500',
        scrolled ? 'border-b border-line bg-bg/75 backdrop-blur-xl' : 'border-b border-transparent',
      )}
    >
      <div className="container-site flex h-18 items-center justify-between gap-6">
        <Link to="/" aria-label={t.a11y.home} className="flex items-center gap-3 rounded-lg">
          <Monogram className="size-8" />
          <span className="hidden font-display text-[0.9375rem] font-semibold tracking-tight sm:inline">
            Luis Felipe Peña
          </span>
        </Link>

        <nav aria-label={t.a11y.mainNav} className="hidden lg:block">
          <ul className="flex items-center gap-1 rounded-full border border-line bg-bg-2/60 p-1 backdrop-blur-md">
            {SECTION_IDS.map((id) => {
              const current = active === id
              return (
                <li key={id}>
                  <Link
                    to={{ pathname: '/', hash: `#${id}` }}
                    aria-current={current ? 'location' : undefined}
                    className={cn(
                      'relative block rounded-full px-4 py-2 text-sm transition-colors duration-300',
                      current ? 'bg-white/[0.07] text-fg' : 'text-fg-muted hover:text-fg',
                    )}
                  >
                    {t.nav[id]}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={t.a11y.openMenu}
            className="inline-flex size-11 items-center justify-center rounded-full border border-line text-fg transition-colors hover:border-line-strong lg:hidden"
          >
            <Menu size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
    {/* Fuera del <header>: su backdrop-filter crearía un contenedor para elementos `fixed`. */}
    <MobileMenu open={menuOpen} onClose={closeMenu} active={active} />
    </>
  )
}
