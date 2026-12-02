import { DoorClosed } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { getBuildings, getRooms } from '../api/rooms.js'
import heroImage from '../assets/images/hero-library.jpg'
import PageBanner from '../components/PageBanner.jsx'
import RoomCard from '../components/RoomCard.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import { errorMessage } from '../lib/errors.js'

function FilterChip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss ${
        active ? 'border-kombu bg-kombu text-paper' : 'border-moss/40 bg-white/60 text-kombu hover:border-moss hover:bg-moss/10'
      }`}
    >
      {children}
    </button>
  )
}

export default function RoomsPage() {
  const [rooms, setRooms] = useState(null)
  const [buildings, setBuildings] = useState([])
  const [buildingId, setBuildingId] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([getRooms(), getBuildings()])
      .then(([roomData, buildingData]) => {
        if (!active) return
        setRooms(roomData)
        setBuildings(buildingData)
      })
      .catch((err) => active && setError(errorMessage(err)))
    return () => {
      active = false
    }
  }, [])

  const buildingsById = useMemo(() => new Map(buildings.map((building) => [building.id, building])), [buildings])
  const visibleRooms = (rooms ?? []).filter((room) => buildingId === null || room.buildingId === buildingId)

  return (
    <>
      <PageBanner title="Učilnice" image={heroImage} crumbs={[{ label: 'Domov', to: '/' }, { label: 'Učilnice' }]} />

      <div className="px-6 py-14 lg:px-12">
        <SectionHeading
          title="Poiščite svoj prostor"
          description="Od tihih sob za samostojno učenje do večjih učilnic za skupinsko delo. Izberite stavbo in poiščite prostor, ki ustreza vašemu načinu dela."
        />

        {buildings.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter po stavbi">
            <FilterChip active={buildingId === null} onClick={() => setBuildingId(null)}>
              Vse stavbe
            </FilterChip>
            {buildings.map((building) => (
              <FilterChip
                key={building.id}
                active={buildingId === building.id}
                onClick={() => setBuildingId(building.id)}
              >
                {building.name}
              </FilterChip>
            ))}
          </div>
        )}

        {error && (
          <p role="alert" className="mt-8 rounded-xl border border-brick/30 bg-brick/5 px-4 py-3 text-sm text-brick">
            {error}
          </p>
        )}

        {!error && rooms === null && (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="overflow-hidden rounded-2xl border border-moss/20">
                <div className="aspect-[16/10] animate-pulse bg-bone" />
                <div className="space-y-3 p-5">
                  <div className="h-3 w-1/3 animate-pulse rounded bg-bone" />
                  <div className="h-5 w-2/3 animate-pulse rounded bg-bone" />
                  <div className="h-3 w-full animate-pulse rounded bg-bone" />
                </div>
              </div>
            ))}
          </div>
        )}

        {rooms !== null && visibleRooms.length === 0 && (
          <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-moss/50 bg-white/40 px-6 py-16 text-center">
            <DoorClosed className="size-10 text-moss" aria-hidden="true" />
            <p className="mt-4 text-lg font-bold text-noir">Tukaj še ni učilnic</p>
            <p className="mt-1 text-sm text-noir/70">Ko bodo učilnice dodane, jih boste našli na tem seznamu.</p>
          </div>
        )}

        {visibleRooms.length > 0 && (
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {visibleRooms.map((room) => (
              <li key={room.id} className="flex">
                <RoomCard room={room} building={buildingsById.get(room.buildingId)} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}
