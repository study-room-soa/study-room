const messages = {
  invalid_credentials: 'Napačen e-poštni naslov ali geslo.',
  email_taken: 'Ta e-poštni naslov je že registriran.',
  validation_failed: 'Preverite vnesene podatke.',
  user_not_found: 'Uporabnik ne obstaja.',
  forbidden: 'Za to dejanje nimate dovoljenja.',
  not_found: 'Vsebina ne obstaja.',
  booking_service_unavailable: 'Storitev za rezervacije trenutno ni dosegljiva. Poskusite znova kasneje.',
  internal_error: 'Na strežniku je prišlo do napake.',
}

const detailMessages = {
  'Room not found': 'Učilnica ne obstaja.',
  'Building not found': 'Stavba ne obstaja.',
  'Booking not found': 'Rezervacija ne obstaja.',
  'Room is already booked for this time period': 'Ta termin je že zaseden. Izberite drug čas.',
  'End time must be after start time': 'Konec termina mora biti za začetkom.',
  'User not found': 'Uporabnik ne obstaja.',
  'User Service unavailable': 'Storitev za uporabnike trenutno ni dosegljiva. Poskusite znova kasneje.',
  'Cannot create booking for another user': 'Rezervacijo lahko ustvarite samo zase.',
  "Cannot access another user's booking": 'Do tuje rezervacije nimate dostopa.',
  'Cannot change booking owner': 'Lastnika rezervacije ni mogoče spremeniti.',
  'Booking must be confirmed': 'Prihod lahko potrdite samo pri potrjeni rezervaciji.',
  'Only confirmed bookings can be updated': 'Spremenite lahko samo potrjeno rezervacijo.',
  'Only confirmed bookings can be cancelled': 'Odpoveste lahko samo potrjeno rezervacijo.',
  "Cannot delete another user's bookings": 'Tujih rezervacij ne morete izbrisati.',
  'Building contains rooms': 'Stavbe z učilnicami ni mogoče izbrisati.',
}

export function errorCode(error) {
  return error.response?.data?.error ?? null
}

export function errorMessage(error) {
  if (!error.response) {
    return 'Strežnik ni dosegljiv. Preverite povezavo in poskusite znova.'
  }

  const data = error.response.data
  if (messages[data?.error]) {
    return messages[data.error]
  }
  if (detailMessages[data?.detail]) {
    return detailMessages[data.detail]
  }
  if (error.response.status >= 500) {
    return 'Storitev trenutno ni dosegljiva. Poskusite znova kasneje.'
  }
  return 'Prišlo je do napake. Poskusite znova.'
}

export function serverFieldErrors(error) {
  const fields = error.response?.data?.fields ?? {}
  return Object.fromEntries(Object.keys(fields).map((field) => [field, 'Neveljavna vrednost.']))
}
