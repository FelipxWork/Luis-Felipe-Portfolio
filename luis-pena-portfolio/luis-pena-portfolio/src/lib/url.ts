const ALLOWED_PROTOCOLS = new Set(['https:', 'mailto:', 'tel:'])

/**
 * Valida enlaces externos antes de renderizarlos.
 * Solo permite https:, mailto: y tel:. Devuelve null si la URL no es válida o usa otro protocolo
 * (p. ej. javascript: o http:), para no mostrar enlaces inseguros.
 */
export function safeExternalUrl(raw: string | null | undefined): string | null {
  if (!raw) return null
  try {
    const url = new URL(raw)
    return ALLOWED_PROTOCOLS.has(url.protocol) ? url.toString() : null
  } catch {
    return null
  }
}

export function isExternal(href: string): boolean {
  return /^(https?:|mailto:|tel:)/.test(href)
}
