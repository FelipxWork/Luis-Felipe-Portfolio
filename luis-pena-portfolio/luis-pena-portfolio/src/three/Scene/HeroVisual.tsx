import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react'

const HeroCanvas = lazy(() => import('./HeroCanvas'))

/** ¿El navegador puede crear un contexto WebGL? (comprobación barata, sin dejar el contexto abierto) */
function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return !!gl
  } catch {
    return false
  }
}

/** Si el chunk de Three.js falla al cargar (red), el Hero sigue funcionando sin escena. */
class SilentBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/**
 * Carga diferida de la escena 3D:
 * 1. Espera a que el navegador esté libre (requestIdleCallback) para no competir con el primer pintado.
 * 2. Comprueba soporte WebGL.
 * 3. Importa el chunk de Three.js.
 */
export function HeroVisual({ className }: { className?: string }) {
  const [load, setLoad] = useState(false)

  useEffect(() => {
    const start = () => {
      if (supportsWebGL()) setLoad(true)
    }
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(start, { timeout: 1500 })
      return () => window.cancelIdleCallback(id)
    }
    const id = setTimeout(start, 300)
    return () => clearTimeout(id)
  }, [])

  return (
    <div aria-hidden="true" className={className}>
      {load && (
        <SilentBoundary>
          <Suspense fallback={null}>
            <HeroCanvas />
          </Suspense>
        </SilentBoundary>
      )}
    </div>
  )
}
