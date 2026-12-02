import { useId } from 'react'

export default function Switch({ checked, onChange, label, description, disabled = false }) {
  const id = useId()

  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <label htmlFor={id} className="block text-sm font-bold text-paper">
          {label}
        </label>
        {description && <p className="mt-1 text-sm leading-relaxed text-bone/75">{description}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bone disabled:opacity-60 ${
          checked ? 'bg-moss' : 'bg-paper/25'
        }`}
      >
        <span
          className={`absolute top-1 left-1 size-5 rounded-full bg-paper transition-transform ${checked ? 'translate-x-5' : ''}`}
        />
      </button>
    </div>
  )
}
