const translations = [
  [/^Your booking #(\d+) has been confirmed\.$/, (id) => `Vaša rezervacija #${id} je potrjena.`],
  [/^Your booking #(\d+) has been cancelled\.$/, (id) => `Vaša rezervacija #${id} je odpovedana.`],
]

const changedEvent = 'studyroom:notifications-changed'

export function notificationText(message) {
  for (const [pattern, translate] of translations) {
    const match = message.match(pattern)
    if (match) return translate(...match.slice(1))
  }
  return message
}

export function notificationKind(message) {
  if (/confirmed|potrjena/i.test(message)) return 'confirmed'
  if (/cancelled|odpovedana/i.test(message)) return 'cancelled'
  return 'general'
}

export function announceNotificationsChanged() {
  window.dispatchEvent(new Event(changedEvent))
}

export function onNotificationsChanged(handler) {
  window.addEventListener(changedEvent, handler)
  return () => window.removeEventListener(changedEvent, handler)
}
