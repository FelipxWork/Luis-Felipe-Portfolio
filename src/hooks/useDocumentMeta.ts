import { useEffect } from 'react'
import { useLocation } from 'react-router'

/** Dominio público (VITE_SITE_URL). Vacío mientras no exista: entonces no se publica canonical ni og:url. */
const SITE_URL = (import.meta.env.VITE_SITE_URL ?? '').replace(/\/$/, '')

function setMeta(attr: 'name' | 'property', key: string, content: string | null) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (content === null) {
    el?.remove()
    return
  }
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = content
}

function setCanonical(href: string | null) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (href === null) {
    el?.remove()
    return
  }
  if (!el) {
    el = document.createElement('link')
    el.rel = 'canonical'
    document.head.appendChild(el)
  }
  el.href = href
}

interface MetaOptions {
  /** Páginas que no deben indexarse (404, herramientas internas). */
  noindex?: boolean
}

/**
 * Actualiza por página: <title>, description, Open Graph, canonical/og:url (si hay dominio) y robots.
 * El idioma no cambia la URL (selector en el cliente), así que no se emiten hreflang.
 */
export function useDocumentMeta(title: string, description?: string, { noindex = false }: MetaOptions = {}) {
  const { pathname } = useLocation()

  useEffect(() => {
    document.title = title
    setMeta('property', 'og:title', title)
    if (description) {
      setMeta('name', 'description', description)
      setMeta('property', 'og:description', description)
    }
    setMeta('name', 'robots', noindex ? 'noindex' : null)

    const url = SITE_URL && !noindex ? `${SITE_URL}${pathname}` : null
    setCanonical(url)
    if (SITE_URL) setMeta('property', 'og:url', url ?? `${SITE_URL}/`)
  }, [title, description, noindex, pathname])
}
