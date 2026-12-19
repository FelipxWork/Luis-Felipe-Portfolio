import { createBrowserRouter } from 'react-router'
import { Layout } from '@/components/Layout/Layout'
import Home from '@/pages/Home/Home'
import NotFound from '@/pages/NotFound/NotFound'

/**
 * Rutas:
 *   /                 Home (una sola página con secciones ancladas)
 *   /projects/:slug   Detalle de proyecto (carga diferida)
 *   *                 404
 */
export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    // Se muestra mientras carga una ruta diferida al entrar directamente por URL.
    // En la Fase 5 se reemplaza por el Loader animado.
    HydrateFallback: () => <div className="min-h-dvh bg-bg" aria-busy="true" />,
    children: [
      { index: true, Component: Home },
      {
        path: 'projects/:slug',
        lazy: async () => ({ Component: (await import('@/pages/ProjectDetails/ProjectDetails')).default }),
      },
      // Guía de estilos: solo en desarrollo. En producción `import.meta.env.DEV` es false
      // y Vite elimina la ruta y su código de la build.
      ...(import.meta.env.DEV
        ? [
            {
              path: 'design-system',
              lazy: async () => ({ Component: (await import('@/pages/DesignSystem/DesignSystem')).default }),
            },
          ]
        : []),
      { path: '*', Component: NotFound },
    ],
  },
])
