import { useEffect, useRef, useState, type FormEvent } from 'react'
import { CheckCircle2, LoaderCircle, Send } from 'lucide-react'
import { format, useI18n } from '@/i18n/context'
import {
  LIMITS,
  PROJECT_TYPES,
  submitContact,
  validateAll,
  validateField,
  type ContactField,
  type ContactValues,
  type ErrorCode,
  type SubmitResult,
} from '@/lib/contact'
import { Button } from '@/components/ui/Button'
import { Magnetic } from '@/components/ui/Magnetic'
import { Field } from './Field'
import { controlClass } from './controlClass'

const EMPTY: ContactValues = { name: '', email: '', company: '', projectType: '', message: '' }

type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent'; name: string } | { kind: 'error'; reason: Exclude<SubmitResult, { ok: true }>['reason'] }

/**
 * Formulario de contacto.
 * - Valida al salir de cada campo (después del primer intento) y al enviar.
 * - Errores asociados a cada campo (aria-invalid + aria-describedby) y foco al primer campo inválido.
 * - Antispam: campo trampa oculto + tiempo mínimo de llenado.
 * - Solo muestra "enviado" si el servicio respondió OK. Sin servicio configurado, lo dice.
 */
export function ContactForm() {
  const { t, locale } = useI18n()
  const f = t.contact.form
  const [values, setValues] = useState<ContactValues>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<ContactField, ErrorCode>>>({})
  const [touched, setTouched] = useState<Partial<Record<ContactField, boolean>>>({})
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [honeypot, setHoneypot] = useState('')
  const startedAt = useRef(0)
  const formRef = useRef<HTMLFormElement>(null)

  // Marca cuándo apareció el formulario (antispam por tiempo mínimo de llenado).
  useEffect(() => {
    startedAt.current = Date.now()
  }, [])

  const update = (field: ContactField, value: string) => {
    const next = { ...values, [field]: value }
    setValues(next)
    if (touched[field]) setErrors((e) => ({ ...e, [field]: validateField(field, next) ?? undefined }))
  }

  const blur = (field: ContactField) => {
    setTouched((t) => ({ ...t, [field]: true }))
    setErrors((e) => ({ ...e, [field]: validateField(field, values) ?? undefined }))
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (status.kind === 'sending') return

    const found = validateAll(values)
    setErrors(found)
    setTouched({ name: true, email: true, company: true, projectType: true, message: true })
    const firstInvalid = (Object.keys(found) as ContactField[])[0]
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus()
      return
    }

    setStatus({ kind: 'sending' })
    const result = await submitContact(values, { honeypot, startedAt: startedAt.current, locale })
    if (result.ok) {
      setStatus({ kind: 'sent', name: values.name.trim() })
      setValues(EMPTY)
      setTouched({})
    } else {
      setStatus({ kind: 'error', reason: result.reason })
    }
  }

  const reset = () => {
    startedAt.current = Date.now()
    setStatus({ kind: 'idle' })
  }

  const err = (field: ContactField) => (errors[field] ? f.errors[errors[field]] : undefined)
  const aria = (field: ContactField) => ({
    id: `contact-${field}`,
    name: field,
    'aria-invalid': errors[field] ? true : undefined,
    'aria-describedby': `contact-${field}-error`,
    onBlur: () => blur(field),
  })

  if (status.kind === 'sent') {
    return (
      <div role="status" className="surface rounded-panel p-8 md:p-12">
        <CheckCircle2 size={28} aria-hidden="true" className="text-success" />
        <h3 className="mt-6 text-h3">{f.success.title}</h3>
        <p className="mt-3 text-fg-muted">{format(f.success.body, { name: status.name })}</p>
        <Button variant="secondary" className="mt-8" onClick={reset}>
          {f.success.again}
        </Button>
      </div>
    )
  }

  const sending = status.kind === 'sending'

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="grid gap-x-5 gap-y-2 sm:grid-cols-2" aria-busy={sending}>
      <Field id="contact-name" label={f.name} error={err('name')}>
        <input
          {...aria('name')}
          type="text"
          autoComplete="name"
          maxLength={LIMITS.name}
          required
          value={values.name}
          onChange={(e) => update('name', e.target.value)}
          className={controlClass(!!errors.name)}
        />
      </Field>

      <Field id="contact-email" label={f.email} error={err('email')}>
        <input
          {...aria('email')}
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={LIMITS.email}
          required
          value={values.email}
          onChange={(e) => update('email', e.target.value)}
          className={controlClass(!!errors.email)}
        />
      </Field>

      <Field id="contact-company" label={f.company} hint={f.optional} error={err('company')}>
        <input
          {...aria('company')}
          type="text"
          autoComplete="organization"
          maxLength={LIMITS.company}
          value={values.company}
          onChange={(e) => update('company', e.target.value)}
          className={controlClass(!!errors.company)}
        />
      </Field>

      <Field id="contact-projectType" label={f.projectType} error={err('projectType')}>
        <select
          {...aria('projectType')}
          required
          value={values.projectType}
          onChange={(e) => update('projectType', e.target.value)}
          className={controlClass(!!errors.projectType) + ' appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2716%27 height=%2716%27 fill=%27none%27 stroke=%27%239295A1%27 stroke-width=%272%27%3E%3Cpath d=%27m4 6 4 4 4-4%27/%3E%3C/svg%3E")] bg-[right_1rem_center] bg-no-repeat pr-10'}
        >
          <option value="" disabled>
            {f.projectTypePlaceholder}
          </option>
          {PROJECT_TYPES.map((type) => (
            <option key={type} value={type}>
              {f.types[type]}
            </option>
          ))}
        </select>
      </Field>

      <Field id="contact-message" label={f.message} error={err('message')} className="sm:col-span-2">
        <textarea
          {...aria('message')}
          rows={6}
          maxLength={LIMITS.message}
          required
          placeholder={f.messagePlaceholder}
          value={values.message}
          onChange={(e) => update('message', e.target.value)}
          className={controlClass(!!errors.message) + ' resize-y'}
        />
      </Field>

      {/* Campo trampa: invisible para personas y lectores de pantalla, visible para bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="contact-website">{f.honeypot}</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="mt-4 flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center">
        <Magnetic className="self-start">
          <Button
            type="submit"
            size="lg"
            disabled={sending}
            icon={sending ? <LoaderCircle size={16} className="animate-spin" /> : <Send size={16} />}
          >
            {sending ? f.sending : f.submit}
          </Button>
        </Magnetic>
        <p role="alert" className="text-sm text-danger">
          {status.kind === 'error' ? f.failure[status.reason] : Object.values(errors).some(Boolean) ? f.errors.summary : ''}
        </p>
      </div>
    </form>
  )
}
