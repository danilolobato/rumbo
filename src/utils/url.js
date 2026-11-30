import { CITIES } from '../data/cities'

const KEYS = ['from', 'to', 'depart', 'ret', 'adults', 'children', 'place', 'checkIn', 'checkOut']

const isCity = (name) => CITIES.some((c) => c.name === name)
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s ?? '') && !Number.isNaN(Date.parse(s))
const int = (v, min, max, fallback) => {
  const n = Number.parseInt(v, 10)
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback
}

export function readSearch() {
  const p = new URLSearchParams(window.location.search)
  const mode = p.get('mode')
  const adults = int(p.get('adults'), 1, 9, 1)
  const children = int(p.get('children'), 0, Math.min(8, 9 - adults), 0)

  if (mode === 'vuelos') {
    const [from, to, depart, ret] = ['from', 'to', 'depart', 'ret'].map((k) => p.get(k))
    if (isCity(from) && isCity(to) && from !== to && isDate(depart) && isDate(ret) && ret >= depart) {
      return { mode, from, to, depart, ret, adults, children, passengers: adults + children }
    }
  }

  if (mode === 'alquileres') {
    const [place, checkIn, checkOut] = ['place', 'checkIn', 'checkOut'].map((k) => p.get(k))
    if (isCity(place) && isDate(checkIn) && isDate(checkOut) && checkOut > checkIn) {
      return { mode, place, checkIn, checkOut, adults, children, guests: adults + children }
    }
  }

  return null
}

export function writeSearch(search) {
  const p = new URLSearchParams()
  if (search) {
    p.set('mode', search.mode)
    KEYS.forEach((k) => {
      if (search[k] !== undefined && search[k] !== '') p.set(k, search[k])
    })
  }
  const qs = p.toString()
  window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname)
}