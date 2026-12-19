import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Fuentes auto-alojadas (sin peticiones a Google Fonts): mejor rendimiento y privacidad.
import '@fontsource-variable/bricolage-grotesque/standard.css' // pesos + ancho + tamaño óptico
import '@fontsource-variable/manrope'
import '@fontsource-variable/jetbrains-mono'
import '@/styles/global.css'
import App from './App'

const root = document.getElementById('root')
if (!root) throw new Error('No se encontró #root en index.html')

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
