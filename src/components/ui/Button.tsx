import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { Link, type To } from 'react-router'
import { cn } from '@/lib/cn'
import { isExternal } from '@/lib/url'

type Variant = 'primary' | 'secondary' | 'ghost'
type Size = 'md' | 'lg'

interface BaseProps {
  variant?: Variant
  size?: Size
  /** Ícono decorativo. Se anima levemente al pasar el cursor. */
  icon?: ReactNode
  iconPosition?: 'start' | 'end'
  className?: string
  children: ReactNode
}

type ButtonAsButton = BaseProps & { to?: never; href?: never } & Omit<ComponentPropsWithoutRef<'button'>, keyof BaseProps>
type ButtonAsRoute = BaseProps & { to: To; href?: never }
type ButtonAsAnchor = BaseProps & { href: string; to?: never } & Omit<ComponentPropsWithoutRef<'a'>, keyof BaseProps | 'href'>

export type ButtonProps = ButtonAsButton | ButtonAsRoute | ButtonAsAnchor

const base =
  'group/btn relative inline-flex select-none items-center justify-center gap-2.5 whitespace-nowrap rounded-full font-medium ' +
  'transition-[background-color,border-color,color,transform] duration-300 ease-out-expo active:scale-[0.97] ' +
  'disabled:pointer-events-none disabled:opacity-50'

const variants: Record<Variant, string> = {
  // Claro sobre oscuro: el contraste máximo se reserva para la acción principal.
  primary: 'bg-fg text-bg hover:bg-white',
  secondary: 'border border-line-strong text-fg hover:border-fg/40 hover:bg-white/[0.04]',
  ghost: 'text-fg-muted hover:text-fg',
}

const sizes: Record<Size, string> = {
  md: 'h-11 px-5 text-sm',
  lg: 'h-13 px-7 text-[0.9375rem]',
}

export function Button(props: ButtonProps) {
  const { variant = 'primary', size = 'md', icon, iconPosition = 'end', className, children, ...rest } = props
  const classes = cn(base, variants[variant], sizes[size], variant === 'ghost' && 'px-0 h-auto', className)

  const iconEl = icon ? (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex transition-transform duration-300 ease-out-expo',
        iconPosition === 'end' ? 'group-hover/btn:translate-x-0.5' : 'group-hover/btn:-translate-x-0.5',
      )}
    >
      {icon}
    </span>
  ) : null

  const content = (
    <>
      {iconPosition === 'start' && iconEl}
      <span>{children}</span>
      {iconPosition === 'end' && iconEl}
    </>
  )

  if ('to' in rest && rest.to !== undefined) {
    const { to, ...linkRest } = rest as ButtonAsRoute
    return (
      <Link to={to} className={classes} {...linkRest}>
        {content}
      </Link>
    )
  }

  if ('href' in rest && rest.href !== undefined) {
    const { href, ...aRest } = rest as Omit<ButtonAsAnchor, keyof BaseProps>
    const external = isExternal(href) && !href.startsWith('mailto:') && !href.startsWith('tel:')
    return (
      <a
        href={href}
        className={classes}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...aRest}
      >
        {content}
      </a>
    )
  }

  const { type = 'button', ...btnRest } = rest as Omit<ButtonAsButton, keyof BaseProps>
  return (
    <button type={type} className={classes} {...btnRest}>
      {content}
    </button>
  )
}
