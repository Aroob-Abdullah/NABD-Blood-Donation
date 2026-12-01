import { Link } from 'react-router-dom'
import { Loader2 } from 'lucide-react'

const VARIANTS = {
  primary: 'btn-primary text-white disabled:opacity-60 disabled:shadow-none',
  secondary: 'bg-brand-100 text-brand-700 hover:bg-brand-200 disabled:opacity-60',
  outline: 'border-[1.5px] border-brand-600 bg-white text-brand-600 hover:bg-brand-50 disabled:opacity-60',
  ghost: 'text-ink/70 hover:bg-black/5 disabled:opacity-50',
  danger: 'border-[1.5px] border-brand-600 bg-white text-brand-600 hover:bg-brand-50 disabled:opacity-60',
  white: 'border border-gray-300 bg-white text-ink hover:bg-gray-50 disabled:opacity-60',
}

const SIZES = {
  sm: 'h-9 px-3.5 text-sm gap-1.5',
  md: 'h-11 px-5 text-[15px] gap-2',
  lg: 'h-12 px-6 text-base gap-2',
  icon: 'size-10',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  pill = false,
  loading = false,
  block = false,
  icon: Icon,
  to,
  className = '',
  children,
  disabled,
  type = 'button',
  ...props
}) {
  const radius = pill ? 'rounded-full' : 'rounded-xl'
  const cls = `inline-flex items-center justify-center font-bold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-200 ${radius} ${VARIANTS[variant]} ${SIZES[size]} ${block ? 'w-full' : ''} ${className}`
  const content = (
    <>
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : Icon ? <Icon className="size-4 shrink-0" aria-hidden /> : null}
      {children}
    </>
  )
  if (to) {
    return (
      <Link to={to} className={cls} {...props}>
        {content}
      </Link>
    )
  }
  return (
    <button type={type} className={cls} disabled={disabled || loading} {...props}>
      {content}
    </button>
  )
}
