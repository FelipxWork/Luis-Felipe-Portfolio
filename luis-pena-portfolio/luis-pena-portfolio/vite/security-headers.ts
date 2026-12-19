/**
 * Cabeceras de seguridad del sitio. Fuente única:
 * - `vite preview` las aplica (vite.config.ts) para probar la build con ellas.
 * - public/.htaccess repite los mismos valores para Apache/Hostinger (mantener ambos en sincronía).
 *
 * CSP:
 * - script-src 'self': solo los JS del propio dominio. El JSON-LD inline es un bloque de datos
 *   (type="application/ld+json"), el navegador no lo ejecuta y la CSP no lo bloquea.
 * - style-src 'unsafe-inline': React, GSAP y Motion escriben estilos en línea (transformaciones).
 * - connect-src 'self': el formulario envía a /api/contact.php. Si se usa Formspree, añadir https://formspree.io.
 */
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ')

export const SECURITY_HEADERS: Record<string, string> = {
  'Content-Security-Policy': CONTENT_SECURITY_POLICY,
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'X-Frame-Options': 'DENY',
}
