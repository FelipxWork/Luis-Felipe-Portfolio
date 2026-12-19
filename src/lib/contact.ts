/**
 * Lógica del formulario de contacto (sin React): validación y envío.
 *
 * Envío: POST JSON a VITE_CONTACT_ENDPOINT (ver .env.example). Por defecto apunta al endpoint
 * propio public/api/contact.php; también es compatible con servicios que aceptan JSON (p. ej. Formspree).
 * Sin endpoint configurado, o si el servidor responde 503, NO se simula éxito: se devuelve 'unavailable'.
 * Nunca se ponen claves privadas aquí: todo lo que empieza por VITE_ es público.
 */

export const PROJECT_TYPES = ['webApp', 'adminSystem', 'inventory', 'invoicing', 'automation', 'ai', 'other'] as const
export type ProjectType = (typeof PROJECT_TYPES)[number]

export interface ContactValues {
  name: string
  email: string
  company: string
  projectType: ProjectType | ''
  message: string
}

export type ContactField = keyof ContactValues
export type ErrorCode =
  | 'nameRequired'
  | 'emailRequired'
  | 'emailInvalid'
  | 'projectTypeRequired'
  | 'messageRequired'
  | 'messageShort'
  | 'tooLong'

export const LIMITS = { name: 100, email: 254, company: 120, message: 5000, messageMin: 20 } as const

// Suficiente para detectar errores de escritura; la verificación real la hace el servicio de envío.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateField(field: ContactField, values: ContactValues): ErrorCode | null {
  const v = values[field].trim()
  switch (field) {
    case 'name':
      if (!v) return 'nameRequired'
      return v.length > LIMITS.name ? 'tooLong' : null
    case 'email':
      if (!v) return 'emailRequired'
      if (v.length > LIMITS.email) return 'tooLong'
      return EMAIL_RE.test(v) ? null : 'emailInvalid'
    case 'company':
      return v.length > LIMITS.company ? 'tooLong' : null
    case 'projectType':
      return (PROJECT_TYPES as readonly string[]).includes(v) ? null : 'projectTypeRequired'
    case 'message':
      if (!v) return 'messageRequired'
      if (v.length < LIMITS.messageMin) return 'messageShort'
      return v.length > LIMITS.message ? 'tooLong' : null
  }
}

export function validateAll(values: ContactValues): Partial<Record<ContactField, ErrorCode>> {
  const errors: Partial<Record<ContactField, ErrorCode>> = {}
  for (const field of Object.keys(values) as ContactField[]) {
    const e = validateField(field, values)
    if (e) errors[field] = e
  }
  return errors
}

export type SubmitResult =
  | { ok: true }
  | { ok: false; reason: 'unavailable' | 'network' | 'server' | 'tooFast' | 'rateLimited' }

/** Traduce el código HTTP del servicio a un motivo mostrable. Solo 2xx cuenta como enviado. */
function reasonFromStatus(status: number): Exclude<SubmitResult, { ok: true }>['reason'] {
  if (status === 503) return 'unavailable'
  if (status === 429) return 'rateLimited'
  return 'server'
}

/** Tiempo mínimo (ms) entre que aparece el formulario y el envío: los bots suelen enviar al instante. */
export const MIN_FILL_TIME = 3000

export async function submitContact(
  values: ContactValues,
  meta: { honeypot: string; startedAt: number; locale: string },
): Promise<SubmitResult> {
  // Antispam 1: campo trampa invisible. Si viene lleno, se descarta en silencio
  // (se responde como éxito para no dar pistas al bot; no llega ningún mensaje).
  if (meta.honeypot.trim() !== '') return { ok: true }
  // Antispam 2: envío demasiado rápido.
  if (Date.now() - meta.startedAt < MIN_FILL_TIME) return { ok: false, reason: 'tooFast' }

  const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT
  if (!endpoint) return { ok: false, reason: 'unavailable' }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15000)
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        name: values.name.trim(),
        email: values.email.trim(),
        company: values.company.trim(),
        projectType: values.projectType,
        message: values.message.trim(),
        locale: meta.locale,
        // El servidor repite las comprobaciones antispam (un bot puede saltarse este JavaScript).
        website: meta.honeypot,
        elapsed: Date.now() - meta.startedAt,
      }),
      signal: controller.signal,
    })
    return res.ok ? { ok: true } : { ok: false, reason: reasonFromStatus(res.status) }
  } catch {
    return { ok: false, reason: 'network' }
  } finally {
    clearTimeout(timeout)
  }
}
