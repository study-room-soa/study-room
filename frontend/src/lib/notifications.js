const translations = [
  [/^Your booking #(\d+) has been confirmed\.$/, (id) => `Vaša rezervacija #${id} je potrjena.`],
  [/^Your booking #(\d+) has been cancelled\.$/, (id) => `Vaša rezervacija #${id} je odpovedana.`],
]

export function notificationText(message) {
  for (const [pattern, translate] of translations) {
    const match = message.match(pattern)
    if (match) return translate(...match.slice(1))
  }
  return message
}
