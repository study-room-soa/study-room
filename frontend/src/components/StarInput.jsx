import { Star } from 'lucide-react'
import { useState } from 'react'

const labels = ['Slabo', 'Zadovoljivo', 'Dobro', 'Zelo dobro', 'Odlično']

export default function StarInput({ value, onChange, error }) {
  const [hovered, setHovered] = useState(0)
  const shown = hovered || value

  return (
    <fieldset>
      <legend className="mb-1.5 block text-sm font-medium text-noir">Vaša ocena</legend>
      <div className="flex items-center gap-3">
        <div className="flex gap-1" onMouseLeave={() => setHovered(0)}>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => onChange(star)}
              onMouseEnter={() => setHovered(star)}
              aria-label={`${star} od 5 – ${labels[star - 1]}`}
              aria-pressed={value === star}
              className="rounded-md p-0.5 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-moss"
            >
              <Star
                className={`size-7 ${star <= shown ? 'fill-moss text-moss' : 'fill-transparent text-tan'}`}
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
        <span className="text-sm font-semibold text-kombu">{shown ? labels[shown - 1] : ''}</span>
      </div>
      {error && <p className="mt-1.5 text-xs text-brick">{error}</p>}
    </fieldset>
  )
}
