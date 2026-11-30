import { useEffect, useState } from 'react'

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

export default function FlipText({ text }) {
  const [display, setDisplay] = useState(text)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setDisplay(text)
      return
    }

    let frame = 0
    const letters = text.split('')
    const total = 4 + letters.length * 2

    const id = setInterval(() => {
      frame++
      const next = letters
        .map((ch, i) => {
          if (ch === ' ' || ch === ':') return ch
          return frame > 4 + i * 2 ? ch : CHARS[Math.floor(Math.random() * CHARS.length)]
        })
        .join('')
      setDisplay(next)

      if (frame >= total) {
        clearInterval(id)
        setDisplay(text)
      }
    }, 45)

    return () => clearInterval(id)
  }, [text])

  return <span>{display}</span>
}