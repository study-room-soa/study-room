import { ArrowRight, CalendarPlus, History } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { getMyBookings } from '../api/bookings.js'
import { getBuildings, getRooms } from '../api/rooms.js'
import heroImage from '../assets/images/hero-library.jpg'
import BookingCard from '../components/BookingCard.jsx'
import PageBanner from '../components/PageBanner.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import { isUpcoming } from '../lib/bookings.js'
import { errorMessage } from '../lib/errors.js'

const clockTickMs = 30000

function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), clockTickMs)
    return () => clearInterval(timer)
  }, [])
  return now
}

export default function MyBookingsPage() {
  const now = useNow()
  const [bookings, setBookings] = useState(null)
  const [rooms, setRooms] = useState(new Map())
  const [buildings, setBuildings] = useState(new Map())
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([getMyBookings(), getRooms(), getBuildings()])
      .then(([bookingData, roomData, buildingData]) => {
        if (!active) return
        setBookings(bookingData)
        setRooms(new Map(roomData.map((room) => [room.id, room])))
        setBuildings(new Map(buildingData.map((building) => [building.id, building])))
      })
      .catch((err) => active && setError(errorMessage(err)))
    return () => {
      active = false
    }
  }, [])

  const { upcoming, history } = useMemo(() => {
    const list = bookings ?? []
    return {
      upcoming: list
        .filter((booking) => isUpcoming(booking, now))
        .sort((a, b) => new Date(a.startTime) - new Date(b.startTime)),
      history: list
        .filter((booking) => !isUpcoming(booking, now))
        .sort((a, b) => new Date(b.startTime) - new Date(a.startTime)),
    }
  }, [bookings, now])

  const replace = (updated) => setBookings((items) => items.map((item) => (item.id === updated.id ? updated : item)))
  const remove = (id) => setBookings((items) => items.filter((item) => item.id !== id))

  const renderCard = (booking) => {
    const room = rooms.get(booking.roomId)
    return (
      <BookingCard
        key={booking.id}
        booking={booking}
        room={room}
        building={room ? buildings.get(room.buildingId) : undefined}
        now={now}
        onChanged={replace}
        onRemoved={remove}
      />
    )
  }

  return (
    <>
      <PageBanner
        title="Moje rezervacije"
        image={heroImage}
        crumbs={[{ label: 'Domov', to: '/' }, { label: 'Moje rezervacije' }]}
      />

      <div className="space-y-14 px-6 py-14 lg:px-12">
        {error && (
          <p role="alert" className="rounded-xl border border-brick/30 bg-brick/5 px-4 py-3 text-sm text-brick">
            {error}
          </p>
        )}

        {!error && bookings === null && (
          <div className="space-y-3" aria-busy="true">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="h-32 animate-pulse rounded-2xl bg-bone" />
            ))}
          </div>
        )}

        {bookings !== null && (
          <>
            <section>
              <SectionHeading
                title="Prihajajoči termini"
                description="Vaši naslednji termini za učenje. Ko pridete v učilnico, potrdite prihod, če pa se načrti spremenijo, termin spremenite ali odpovejte."
              />
              {upcoming.length > 0 ? (
                <ul className="mt-8 space-y-4">{upcoming.map(renderCard)}</ul>
              ) : (
                <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-moss/50 bg-white/40 px-6 py-14 text-center">
                  <CalendarPlus className="size-10 text-moss" aria-hidden="true" />
                  <p className="mt-4 text-lg font-bold text-noir">Pred vami ni rezerviranih terminov</p>
                  <p className="mt-1 text-sm text-noir/70">Poiščite prost prostor in si zagotovite mir za delo.</p>
                  <Link
                    to="/ucilnice"
                    className="group mt-6 inline-flex items-center gap-2 rounded-xl bg-kombu px-5 py-2.5 text-sm font-bold text-paper transition-colors hover:bg-noir"
                  >
                    Poišči učilnico
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </section>

            <section>
              <SectionHeading
                title="Zgodovina"
                description="Pretekli in odpovedani termini. Seznam lahko počistite, ko jih ne potrebujete več."
              />
              {history.length > 0 ? (
                <ul className="mt-8 space-y-4">{history.map(renderCard)}</ul>
              ) : (
                <p className="mt-8 flex items-center gap-2 text-sm text-noir/60">
                  <History className="size-4 text-moss" aria-hidden="true" />
                  Še nimate preteklih rezervacij.
                </p>
              )}
            </section>
          </>
        )}
      </div>
    </>
  )
}
