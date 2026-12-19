import { cn } from '@/lib/cn'

/** Clases compartidas por input, select y textarea del formulario. */
export const controlClass = (invalid: boolean) =>
  cn(
    'w-full rounded-control border bg-bg-2 px-4 py-3 text-[0.9375rem] text-fg placeholder:text-fg-muted/70',
    'transition-colors duration-300 outline-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-cyan',
    invalid ? 'border-danger/70' : 'border-line hover:border-line-strong',
  )
