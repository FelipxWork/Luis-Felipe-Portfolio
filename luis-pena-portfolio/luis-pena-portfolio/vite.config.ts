import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'
import { seoPlugin } from './vite/seo-plugin.ts'
import { SECURITY_HEADERS } from './vite/security-headers.ts'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')

  return {
    plugins: [react(), tailwindcss(), seoPlugin(env.VITE_SITE_URL)],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      // Desarrollo: /api/* va al servidor PHP local que sirve public/ (npm run dev:api).
      proxy: {
        '/api': {
          target: process.env.CONTACT_API_TARGET ?? 'http://127.0.0.1:8787',
          changeOrigin: true,
        },
      },
    },
    // La build se revisa con las mismas cabeceras de seguridad que tendrá en producción (.htaccess).
    preview: {
      headers: SECURITY_HEADERS,
    },
    build: {
      target: 'es2022',
      sourcemap: false,
      // El único chunk que supera 500 kB es HeroCanvas (Three.js, ~136 kB gzip): se descarga diferido
      // (requestIdleCallback), solo si hay WebGL y nunca bloquea el primer pintado.
      chunkSizeWarningLimit: 600,
      // Las fuentes nunca se incrustan como data: URI en el CSS: se mantienen como archivos
      // cacheables y la CSP puede limitar font-src a 'self'.
      assetsInlineLimit: (filePath) => (filePath.endsWith('.woff2') ? false : undefined),
      rolldownOptions: {
        output: {
          // Librerías estables en archivos propios: el navegador las conserva en caché entre
          // despliegues aunque cambie el código del sitio, y se descargan en paralelo.
          // Motion y Three.js NO se agrupan: sus partes diferidas (motionFeatures, HeroCanvas)
          // deben seguir cargándose solo cuando hacen falta.
          codeSplitting: {
            groups: [
              { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
              { name: 'router', test: /node_modules[\\/]react-router[\\/]/ },
              { name: 'gsap', test: /node_modules[\\/](gsap|@gsap|lenis)[\\/]/ },
            ],
          },
        },
      },
    },
  }
})
