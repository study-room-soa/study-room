import { useId } from 'react'

export default function TextArea({ label, error, hint, rows = 4, className = '', ...props }) {
  const id = useId()
  const messageId = `${id}-message`

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-noir">
        {label}
      </label>
      <textarea
        id={id}
        rows={rows}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? messageId : undefined}
        className={`block w-full resize-y rounded-lg border bg-white/80 px-3.5 py-2.5 text-sm text-noir placeholder:text-noir/40 transition-colors focus:outline-none focus:ring-2 ${
          error ? 'border-brick focus:ring-brick/25' : 'border-tan focus:border-moss focus:ring-moss/30'
        }`}
        {...props}
      />
      {(error || hint) && (
        <p id={messageId} className={`mt-1.5 text-xs ${error ? 'text-brick' : 'text-noir/60'}`}>
          {error || hint}
        </p>
      )}
    </div>
  )
}
