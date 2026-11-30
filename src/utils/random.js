// Devuelve una función "random" que da siempre la misma secuencia para el mismo texto
export function seeded(text) {
  let h = 2166136261
  for (const ch of text) {
    h ^= ch.charCodeAt(0)
    h = Math.imul(h, 16777619)
  }
  return () => {
    h += 0x6d2b79f5
    let t = h
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const pick = (rnd, list) => list[Math.floor(rnd() * list.length)]

export const between = (rnd, min, max) => Math.floor(min + rnd() * (max - min + 1))