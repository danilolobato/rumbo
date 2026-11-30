const USERS_KEY = 'rumbo:users'
const SESSION_KEY = 'rumbo:session'

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* modo privado o storage lleno: la sesión sigue en memoria */
  }
}

async function hash(text) {
  if (!globalThis.crypto?.subtle) return btoa(unescape(encodeURIComponent(text)))
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('')
}

const makeSalt = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join('')

function startSession(user) {
  const session = { name: user.name, email: user.email }
  write(SESSION_KEY, session)
  return session
}

export async function register({ name, email, password }) {
  const mail = email.trim().toLowerCase()
  const users = read(USERS_KEY, [])
  if (users.some((u) => u.email === mail)) {
    throw new Error('Ya existe una cuenta con ese email')
  }
  const salt = makeSalt()
  const user = { name: name.trim(), email: mail, salt, hash: await hash(salt + password) }
  write(USERS_KEY, [...users, user])
  return startSession(user)
}

export async function login({ email, password }) {
  const mail = email.trim().toLowerCase()
  const user = read(USERS_KEY, []).find((u) => u.email === mail)
  if (!user || user.hash !== (await hash(user.salt + password))) {
    throw new Error('Email o contraseña incorrectos')
  }
  return startSession(user)
}

export const getSession = () => read(SESSION_KEY, null)

export const logout = () => {
  try {
    localStorage.removeItem(SESSION_KEY)
  } catch {
    /* nada */
  }
}