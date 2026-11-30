export const money = (n) => `US$ ${n.toLocaleString('es-AR')}`

export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`

// Minutos desde medianoche -> "07:25" (si pasa de 1440, es del día siguiente)
export const fmtTime = (min) => {
  const m = min % 1440
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

export const dayOffset = (min) => Math.floor(min / 1440)

export const fmtDuration = (min) =>
  `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')} min`

export const fmtDate = (iso) =>
  new Date(`${iso}T00:00:00`)
    .toLocaleDateString('es-AR', { day: 'numeric', month: 'short' })
    .replace('.', '')

export const fmtWeekday = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('es-AR', { weekday: 'short' }).replace('.', '')