import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <div className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <p className="font-display text-7xl text-tan">404</p>
        <h1 className="mt-4 text-3xl font-semibold text-noir">Strani ni mogoče najti</h1>
        <p className="mt-2 text-sm text-noir/70">Povezava je napačna ali pa stran ne obstaja več.</p>
        <Link
          to="/"
          className="mt-8 inline-flex rounded-lg bg-kombu px-5 py-2.5 text-sm font-semibold text-paper hover:bg-noir"
        >
          Na domačo stran
        </Link>
      </div>
    </div>
  )
}
