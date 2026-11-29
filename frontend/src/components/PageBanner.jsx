import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'

export default function PageBanner({ title, image, crumbs = [] }) {
  return (
    <section className="relative bg-kombu bg-cover bg-center" style={{ backgroundImage: `url(${image})` }}>
      <div className="absolute inset-0 bg-linear-to-b from-kombu/75 via-noir/70 to-kombu/85" />
      <div className="relative px-6 py-14 text-center sm:py-16 lg:px-12">
        <h1 className="text-3xl font-semibold text-paper sm:text-4xl">{title}</h1>
        <nav aria-label="Drobtinice" className="mt-3">
          <ol className="flex flex-wrap items-center justify-center gap-2 text-sm text-bone/85">
            {crumbs.map((crumb, index) => (
              <li key={crumb.label} className="flex items-center gap-2">
                {index > 0 && <ChevronRight className="size-3.5 text-bone/60" aria-hidden="true" />}
                {crumb.to ? (
                  <Link to={crumb.to} className="transition-colors hover:text-paper">
                    {crumb.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="font-semibold text-paper">
                    {crumb.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  )
}
