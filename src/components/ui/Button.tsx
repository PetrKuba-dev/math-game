import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'success'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  variant?: Variant
  size?: 'sm' | 'md' | 'lg'
}

const variants: Record<Variant, string> = {
  primary:
    'bg-arcade-pink hover:bg-pink-400 text-white shadow-lg shadow-pink-500/30',
  secondary:
    'bg-arcade-purple hover:bg-violet-500 text-white shadow-lg shadow-violet-500/30',
  danger: 'bg-arcade-red hover:bg-rose-400 text-white',
  ghost: 'bg-white/10 hover:bg-white/20 text-white',
  success: 'bg-arcade-green hover:bg-emerald-400 text-slate-900',
}

const sizes = {
  sm: 'px-3 py-2 text-sm rounded-xl',
  md: 'px-5 py-3 text-base rounded-2xl',
  lg: 'px-8 py-4 text-xl rounded-3xl',
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      className={[
        'font-semibold transition active:scale-95 disabled:opacity-40 disabled:pointer-events-none',
        variants[variant],
        sizes[size],
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </button>
  )
}
