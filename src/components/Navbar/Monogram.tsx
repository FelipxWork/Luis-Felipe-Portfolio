import { useId } from 'react'

/** Monograma LP (mismo trazo que el favicon). Decorativo: el texto accesible lo da el enlace contenedor. */
export function Monogram({ className }: { className?: string }) {
  const gradientId = useId()
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8B5CF6" />
          <stop offset="1" stopColor="#5685FF" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="#171920" stroke="rgba(255,255,255,0.09)" />
      <path d="M18 16v32h14" fill="none" stroke="#F5F5F7" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M36 48V16h6a8 8 0 0 1 0 16h-6"
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
