import { Link } from 'react-router'

export default function Logo({ inverted = false }) {
  return (
    <Link to="/" className="inline-flex items-center gap-3">
      <span
        className={`grid size-10 place-items-center rounded-lg font-display text-xl font-semibold ${
          inverted ? 'bg-bone text-kombu' : 'bg-kombu text-bone'
        }`}
      >
        S
      </span>
      <span className="leading-tight">
        <span className={`block font-display text-xl font-semibold ${inverted ? 'text-bone' : 'text-noir'}`}>
          StudyRoom
        </span>
        <span
          className={`block text-[11px] font-medium uppercase tracking-[0.18em] ${
            inverted ? 'text-bone/75' : 'text-noir/60'
          }`}
        >
          Rezervacija učilnic
        </span>
      </span>
    </Link>
  )
}
