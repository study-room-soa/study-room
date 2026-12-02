const storageKey = 'studyroom.token'

export function readToken() {
  return localStorage.getItem(storageKey)
}

export function saveToken(token) {
  localStorage.setItem(storageKey, token)
}

export function clearToken() {
  localStorage.removeItem(storageKey)
}

export function decodeToken(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const bytes = Uint8Array.from(atob(payload), (char) => char.charCodeAt(0))
    const claims = JSON.parse(new TextDecoder().decode(bytes))
    return { id: Number(claims.sub), name: claims.name, expiresAt: claims.exp * 1000 }
  } catch {
    return null
  }
}
