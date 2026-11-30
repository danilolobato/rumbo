import { seeded, pick, between } from '../utils/random'
import { nightsBetween } from '../utils/dates'

export const TYPES = ['Departamento', 'Casa', 'Cabaña', 'Loft', 'Estudio']
const ADJ = ['luminoso', 'con vista', 'céntrico', 'tranquilo', 'con balcón', 'moderno', 'con pileta']
const ZONES = ['Centro', 'Casco histórico', 'Zona costera', 'Barrio norte', 'Cerca del aeropuerto', 'Zona residencial']
const TONES = ['#FFE9A0', '#CFE8FF', '#D8F5E4', '#FFD9CF', '#E7DDFF']

export function generateStays({ place, checkIn, checkOut, guests }) {
  const rnd = seeded(`${place}-${checkIn}`)
  const nights = nightsBetween(checkIn, checkOut)

  return Array.from({ length: 8 }, (_, id) => {
    const type = pick(rnd, TYPES)
    const price = Math.round(between(rnd, 35, 170) / 5) * 5

    return {
      id,
      type,
      title: `${type} ${pick(rnd, ADJ)}`,
      zone: pick(rnd, ZONES),
      rating: between(rnd, 40, 49) / 10,
      reviews: between(rnd, 12, 480),
      capacity: guests + between(rnd, 0, 3),
      beds: Math.max(1, Math.ceil(guests / 2) + between(rnd, 0, 1)),
      tone: pick(rnd, TONES),
      price, // por noche
      nights,
      total: price * nights,
    }
  })
}