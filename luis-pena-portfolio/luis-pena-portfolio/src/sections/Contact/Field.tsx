import type { ReactNode } from 'react'

/** Etiqueta + control + mensaje de error asociado por aria-describedby. */
export function Field({
  id,
  label,
  hint,
  error,
  children,
  className,
}: {
  id: string
  label: string
  hint?: string
  error?: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 flex items-baseline gap-2 text-sm font-medium">
        {label}
        {hint && <span className="font-normal text-fg-muted">({hint})</span>}
      </label>
      {children}
      <p id={`${id}-error`} className="mt-2 min-h-5 text-sm text-danger" aria-live="polite">
        {error}
      </p>
    </div>
  )
}
