const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateLogin({ email, password }) {
  const errors = {}
  if (!emailPattern.test(email.trim())) errors.email = 'Vnesite veljaven e-poštni naslov.'
  if (!password) errors.password = 'Vnesite geslo.'
  return errors
}

export function validateRegister({ name, email, password, confirmPassword }) {
  const errors = {}
  if (!name.trim()) errors.name = 'Vnesite ime in priimek.'
  else if (name.trim().length > 100) errors.name = 'Ime je lahko dolgo največ 100 znakov.'
  if (!emailPattern.test(email.trim())) errors.email = 'Vnesite veljaven e-poštni naslov.'
  if (password.length < 8) errors.password = 'Geslo mora imeti vsaj 8 znakov.'
  else if (password.length > 72) errors.password = 'Geslo je lahko dolgo največ 72 znakov.'
  if (confirmPassword !== password) errors.confirmPassword = 'Gesli se ne ujemata.'
  return errors
}
