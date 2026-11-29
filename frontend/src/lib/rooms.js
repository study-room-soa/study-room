import room1 from '../assets/images/room-1.jpg'
import room2 from '../assets/images/room-2.jpg'
import room3 from '../assets/images/room-3.jpg'
import room4 from '../assets/images/room-4.jpg'
import room5 from '../assets/images/room-5.jpg'
import room6 from '../assets/images/room-6.jpg'

const images = [room1, room2, room3, room4, room5, room6]

export function roomImage(roomId) {
  return images[(Math.max(roomId, 1) - 1) % images.length]
}

export function floorLabel(floor) {
  if (floor === 0) return 'Pritličje'
  if (floor < 0) return `${Math.abs(floor)}. klet`
  return `${floor}. nadstropje`
}

export function capacityLabel(capacity) {
  const mod100 = capacity % 100
  if (mod100 === 1) return `${capacity} oseba`
  if (mod100 === 2) return `${capacity} osebi`
  if (mod100 === 3 || mod100 === 4) return `${capacity} osebe`
  return `${capacity} oseb`
}
