import { LoaderCircle } from 'lucide-react'

const variants = {
  primary: 'bg-kombu text-paper hover:bg-noir disabled:bg-kombu/60',
  secondary: 'border border-tan bg-transparent text-kombu hover:border-moss hover:bg-bone/40',
  ghost: 'bg-transparent text-noir/80 hover:bg-bone/50 hover:text-noir',
  danger: 'bg-brick text-paper hover:bg-brick/85 disabled:bg-brick/60',
}

export default function Button({ variant = 'primary', loading = false, className = '', children, ...props }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
}
