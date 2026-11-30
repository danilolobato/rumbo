import { useEffect, useRef, useState } from 'react'
import { paxLabel } from '../utils/pricing'

function Row({ title, hint, value, min, max, onChange }) {
  return (
    <div className="pax__row">
      <div>
        <strong>{title}</strong>
        <small>{hint}</small>
      </div>
      <div className="stepper">
        <button type="button" aria-label={`Menos ${title.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(value - 1)}>
          −
        </button>
        <strong>{value}</strong>
        <button type="button" aria-label={`Más ${title.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(value + 1)}>
          +
        </button>
      </div>
    </div>
  )
}

export default function PaxField({ label, adults, kids, onChange }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="field-wrap" ref={ref}>
      <div className="field">
        <span className="field__label">{label}</span>
        <button type="button" className="pax__btn" aria-expanded={open} onClick={() => setOpen(!open)}>
          {paxLabel(adults, kids)}
        </button>
      </div>

      {open && (
        <div className="options pax__panel">
          <Row
            title="Adultos"
            hint="Desde 12 años"
            value={adults}
            min={1}
            max={9 - kids}
            onChange={(v) => onChange({ adults: v, kids })}
          />
          <Row
            title="Niños"
            hint="De 2 a 11 años · 25% menos"
            value={kids}
            min={0}
            max={Math.min(8, 9 - adults)}
            onChange={(v) => onChange({ adults, kids: v })}
          />
          <button type="button" className="pax__done" onClick={() => setOpen(false)}>
            Listo
          </button>
        </div>
      )}
    </div>
  )
}