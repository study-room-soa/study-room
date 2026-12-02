import { Star } from 'lucide-react'

export default function StarRating({ value, size = 'size-4' }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`Ocena ${value} od 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${size} ${star <= Math.round(value) ? 'fill-moss text-moss' : 'fill-transparent text-tan'}`}
          aria-hidden="true"
        />
      ))}
    </span>
  )
}
