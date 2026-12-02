import { Building2, CircleCheck, Layers, MapPin, Star, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { getBuildings, getRoom } from '../api/rooms.js'
import heroImage from '../assets/images/hero-library.jpg'
import BookingForm from '../components/BookingForm.jsx'
import IssueReport from '../components/IssueReport.jsx'
import PageBanner from '../components/PageBanner.jsx'
import RoomReviews from '../components/RoomReviews.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import { errorMessage } from '../lib/errors.js'
import { ratingFormat } from '../lib/format.js'
import { capacityLabel, floorLabel, roomImage } from '../lib/rooms.js'

const rules = [
  'Termin se ne sme prekrivati z drugo rezervacijo iste učilnice.',
  'Ob prihodu v učilnico potrdite prisotnost (check-in).',
  'Če učilnice ne potrebujete več, rezervacijo pravočasno odpovejte.',
  'Prostor pustite urejen za naslednjo skupino.',
]

function Fact({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-10 place-items-center rounded-xl bg-moss/20 text-kombu">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <span>
        <span className="block text-xs text-noir/60">{label}</span>
        <span className="block text-sm font-bold text-noir">{value}</span>
      </span>
    </div>
  )
}

export default function RoomDetailPage() {
  const { id } = useParams()
  const roomId = Number(id)
  const [room, setRoom] = useState(null)
  const [building, setBuilding] = useState(null)
  const [liveRating, setLiveRating] = useState(undefined)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setRoom(null)
    setLiveRating(undefined)
    setError('')
    Promise.all([getRoom(roomId), getBuildings()])
      .then(([roomData, buildings]) => {
        if (!active) return
        setRoom(roomData)
        setBuilding(buildings.find((item) => item.id === roomData.buildingId) ?? null)
      })
      .catch((err) => active && setError(errorMessage(err)))
    return () => {
      active = false
    }
  }, [roomId])

  const rating = liveRating !== undefined ? liveRating : room?.averageRating

  const crumbs = [{ label: 'Domov', to: '/' }, { label: 'Učilnice', to: '/ucilnice' }, { label: room?.name ?? 'Učilnica' }]

  if (error) {
    return (
      <>
        <PageBanner title="Učilnica" image={heroImage} crumbs={crumbs} />
        <div className="px-6 py-14 lg:px-12">
          <p role="alert" className="rounded-xl border border-brick/30 bg-brick/5 px-4 py-3 text-sm text-brick">
            {error}
          </p>
          <Link to="/ucilnice" className="mt-6 inline-block text-sm font-semibold text-kombu underline-offset-4 hover:underline">
            Nazaj na seznam učilnic
          </Link>
        </div>
      </>
    )
  }

  return (
    <>
      <PageBanner title={room?.name ?? 'Učilnica'} image={room ? roomImage(room.id) : heroImage} crumbs={crumbs} />

      <div className="grid gap-10 px-6 py-14 lg:grid-cols-[1fr_400px] lg:px-12">
        <div className="min-w-0">
          {!room ? (
            <div className="space-y-4" aria-busy="true">
              <div className="aspect-[16/9] animate-pulse rounded-2xl bg-bone" />
              <div className="h-6 w-1/3 animate-pulse rounded bg-bone" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-bone" />
            </div>
          ) : (
            <>
              <img src={roomImage(room.id)} alt="" className="aspect-[16/9] w-full rounded-2xl bg-bone object-cover" />

              <div className="mt-6 rounded-2xl border border-moss/30 bg-white/60 p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    {building && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-kombu px-3 py-1 text-xs font-semibold text-paper">
                        <Building2 className="size-3.5" aria-hidden="true" />
                        {building.name}
                      </span>
                    )}
                    <h2 className="mt-3 text-2xl font-bold text-noir">{room.name}</h2>
                    {building && (
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-noir/70">
                        <MapPin className="size-4 text-moss" aria-hidden="true" />
                        {building.address}
                      </p>
                    )}
                  </div>
                  <a href="#ocene" className="flex items-center gap-1.5 text-sm font-semibold text-noir hover:text-kombu">
                    <Star className="size-4 fill-moss text-moss" aria-hidden="true" />
                    {rating != null ? `${ratingFormat.format(rating)} / 5` : 'Še brez ocen'}
                  </a>
                </div>

                <div className="mt-6 grid gap-4 border-t border-tan/60 pt-6 sm:grid-cols-3">
                  <Fact icon={Users} label="Kapaciteta" value={capacityLabel(room.capacity)} />
                  <Fact icon={Layers} label="Nadstropje" value={floorLabel(room.floor)} />
                  <Fact icon={Building2} label="Stavba" value={building?.name ?? '–'} />
                </div>
              </div>

              <section className="mt-12">
                <SectionHeading
                  title="O učilnici"
                  description={room.description || 'Za to učilnico še ni opisa.'}
                />
              </section>

              <section className="mt-12">
                <SectionHeading
                  title="Pravila rezervacije"
                  description="Nekaj preprostih dogovorov, da bo prostor prijeten za vse, ki ga uporabljajo."
                />
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {rules.map((rule) => (
                    <li key={rule} className="flex gap-3 text-sm leading-relaxed text-noir/80">
                      <CircleCheck className="mt-0.5 size-4 shrink-0 text-moss" aria-hidden="true" />
                      {rule}
                    </li>
                  ))}
                </ul>
              </section>

              <section id="ocene" className="mt-12 scroll-mt-6">
                <SectionHeading
                  title="Ocene in izkušnje"
                  description="Kako se v tej učilnici učijo drugi študenti? Preberite njihove vtise in delite svojega, ko prostor preizkusite."
                />
                <RoomReviews roomId={roomId} onRatingChange={setLiveRating} />
                <IssueReport roomId={roomId} />
              </section>
            </>
          )}
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <BookingForm roomId={roomId} />
        </aside>
      </div>
    </>
  )
}
