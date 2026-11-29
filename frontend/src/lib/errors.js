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
  if (typeof data?.detail === 'string') {
    return data.detail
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
