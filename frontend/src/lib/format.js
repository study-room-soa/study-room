export function plural(count, [one, two, few, many]) {
  const mod100 = Math.abs(count) % 100
  if (mod100 === 1) return `${count} ${one}`
  if (mod100 === 2) return `${count} ${two}`
  if (mod100 === 3 || mod100 === 4) return `${count} ${few}`
  return `${count} ${many}`
}

export function initials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

export const ratingFormat = new Intl.NumberFormat('sl-SI', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export const dateFormat = new Intl.DateTimeFormat('sl-SI', { day: 'numeric', month: 'long', year: 'numeric' })

export const dayFormat = new Intl.DateTimeFormat('sl-SI', { weekday: 'long', day: 'numeric', month: 'long' })

export const timeFormat = new Intl.DateTimeFormat('sl-SI', { hour: '2-digit', minute: '2-digit' })
