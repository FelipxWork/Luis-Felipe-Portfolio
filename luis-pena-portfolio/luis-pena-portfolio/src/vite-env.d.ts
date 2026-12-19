/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL pública que recibe el formulario de contacto (POST JSON). Vacía = formulario no conectado. */
  readonly VITE_CONTACT_ENDPOINT?: string
  /** Dominio público con https:// (canonical, og:url, sitemap). */
  readonly VITE_SITE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
