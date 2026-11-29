import { ArrowRight, Building2, Layers, Users } from 'lucide-react'
import { Link } from 'react-router'
import { capacityLabel, floorLabel, roomImage } from '../lib/rooms.js'

export default function RoomCard({ room, building }) {
  return (
    <Link
      to={`/ucilnice/${room.id}`}
      className="group flex w-full flex-col overflow-hidden rounded-2xl border border-moss/30 bg-white/60 transition-colors hover:border-moss focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
    >
      <div className="aspect-[16/10] overflow-hidden bg-bone">
        <img
          src={roomImage(room.id)}
          alt=""
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        {building && (
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-moss">
            <Building2 className="size-3.5" aria-hidden="true" />
            {building.name}
          </p>
        )}
        <h3 className="mt-2 text-lg font-bold text-noir">{room.name}</h3>
        {room.description && <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-noir/70">{room.description}</p>}

        <div className="mt-auto flex items-center justify-between border-t border-tan/60 pt-4 text-sm text-noir/75">
          <span className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Users className="size-4 text-moss" aria-hidden="true" />
              {capacityLabel(room.capacity)}
            </span>
            <span className="flex items-center gap-1.5">
              <Layers className="size-4 text-moss" aria-hidden="true" />
              {floorLabel(room.floor)}
            </span>
          </span>
          <ArrowRight
            className="size-4 text-kombu transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </div>
      </div>
    </Link>
  )
}
