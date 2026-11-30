import { plural } from './format'

export const CHILD_RATE = 0.75

export const baseTotal = (price, adults, children) =>
  Math.round(price * (adults + children * CHILD_RATE))

export const paxLabel = (adults, children) =>
  children
    ? `${plural(adults, 'adulto', 'adultos')} y ${plural(children, 'niño', 'niños')}`
    : plural(adults, 'adulto', 'adultos')

export const favKey = (search, item) =>
  search.mode === 'vuelos'
    ? `v|${search.from}|${search.to}|${search.depart}|${search.ret}|${item.id}`
    : `a|${search.place}|${search.checkIn}|${search.checkOut}|${item.id}`