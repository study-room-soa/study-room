import { CircleCheck, CircleX } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getServiceStatuses } from '../api/status.js'
import heroImage from '../assets/images/hero-library.jpg'
import PageBanner from '../components/PageBanner.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import { errorMessage } from '../lib/errors.js'
import { dateFormat, timeFormat } from '../lib/format.js'

const REFRESH_MS = 30 * 1000

const labels = {
  'room-service': 'Učilnice',
  'booking-service': 'Rezervacije',
  'user-service': 'Uporabniki',
  'review-service': 'Ocene in okvare',
  'notification-service': 'Obvestila',
  'log-service': 'Dnevniški zapisi',
}

function lastHeartbeatText(value) {
  if (!value) return 'Storitev se še ni javila.'
  const date = new Date(value)
  return `Zadnji odziv: ${dateFormat.format(date)} ob ${timeFormat.format(date)}`
}

function ServiceCard({ service }) {
  const up = service.status === 'UP'
  const Icon = up ? CircleCheck : CircleX

  return (
    <li className="rounded-2xl border border-tan/60 bg-white/60 p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-lg font-bold text-noir">{labels[service.imeStoritve] ?? service.imeStoritve}</h3>
          <p className="text-sm text-noir/60">{service.imeStoritve}</p>
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold ${
            up ? 'bg-moss/20 text-kombu' : 'bg-brick/10 text-brick'
          }`}
        >
          <Icon className="size-4" aria-hidden="true" />
          {service.status}
        </span>
      </div>
      <p className="mt-4 text-sm text-noir/70">{lastHeartbeatText(service.zadnjiHeartbeat)}</p>
    </li>
  )
}

export default function StatusPage() {
  const [services, setServices] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    let timer

    async function load() {
      try {
        const data = await getServiceStatuses()
        if (!active) return
        setServices(data)
        setError('')
      } catch (err) {
        if (!active) return
        setServices(null)
        setError(errorMessage(err))
      }
      timer = setTimeout(load, REFRESH_MS)
    }

    load()
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [])

  const upCount = services?.filter((service) => service.status === 'UP').length

  return (
    <>
      <PageBanner
        title="Stanje storitev"
        image={heroImage}
        crumbs={[{ label: 'Domov', to: '/' }, { label: 'Stanje storitev' }]}
      />

      <div className="px-6 py-14 lg:px-12">
        <SectionHeading
          title="Delovanje sistema"
          description="Trenutno stanje vseh storitev StudyRoom. Podatki se samodejno osvežijo vsakih 30 sekund."
        />

        {error && (
          <p role="alert" className="mt-8 rounded-xl border border-brick/30 bg-brick/5 px-4 py-3 text-sm text-brick">
            {error}
          </p>
        )}

        {!error && services === null && (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="h-32 animate-pulse rounded-2xl bg-bone" />
            ))}
          </div>
        )}

        {services !== null && (
          <>
            <p className="mt-8 font-semibold text-noir" aria-live="polite">
              Delujoče storitve: {upCount} od {services.length}
            </p>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {services.map((service) => (
                <ServiceCard key={service.imeStoritve} service={service} />
              ))}
            </ul>
          </>
        )}
      </div>
    </>
  )
}
