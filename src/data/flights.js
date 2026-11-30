import { seeded, pick, between } from '../utils/random'
import { shiftISO, today } from '../utils/dates'

export const AIRLINES = ['Rumbo Air', 'Austral Sur', 'Andes Jet', 'Pampa Fly', 'Cóndor']

function makeLeg(rnd, stops) {
  const dep = between(rnd, 5, 22) * 60 + pick(rnd, [0, 15, 30, 45])
  const duration = between(rnd, 120, 420) + stops * between(rnd, 90, 180)
  return { code: `RB ${between(rnd, 100, 999)}`, stops, dep, duration, arr: dep + duration }
}

// Precio por adulto, ida y vuelta
export function generateFlights({ from, to, depart, ret }) {
  const rnd = seeded(`${from}-${to}-${depart}-${ret}`)
  const base = between(rnd, 260, 900)

  return Array.from({ length: 10 }, (_, id) => {
    const out = makeLeg(rnd, pick(rnd, [0, 0, 1, 1, 2]))
    const back = makeLeg(rnd, pick(rnd, [0, 1, 1, 2]))
    const price =
      Math.round((base + between(rnd, -60, 260) - (out.stops + back.stops) * 20) / 5) * 5
    return { id, airline: pick(rnd, AIRLINES), from, to, out, back, price }
  })
}

export const cheapestPrice = (search) =>
  Math.min(...generateFlights(search).map((f) => f.price))

// Precio mínimo para 3 días antes y 3 después, manteniendo el largo del viaje
export function priceCalendar({ from, to, depart, ret }) {
  const min = today()
  return [-3, -2, -1, 0, 1, 2, 3].map((offset) => {
    const date = shiftISO(depart, offset)
    const disabled = date < min
    return {
      offset,
      date,
      disabled,
      price: disabled ? 0 : cheapestPrice({ from, to, depart: date, ret: shiftISO(ret, offset) }),
    }
  })
}