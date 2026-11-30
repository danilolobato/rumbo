import { useMemo } from 'react'
import { priceCalendar } from '../data/flights'
import { usePrefs } from '../context/PrefsContext'
import { fmtDate, fmtWeekday } from '../utils/format'

export default function PriceCalendar({ search, onPick }) {
  const { fmt } = usePrefs()
  const days = useMemo(() => priceCalendar(search), [search])
  const lowest = Math.min(...days.filter((d) => !d.disabled).map((d) => d.price))

  return (
    <div className="pcal" role="group" aria-label="Precios según la fecha de ida">
      <p className="pcal__title">
        Probá otras fechas <small>mismo largo de viaje</small>
      </p>
      <ul>
        {days.map((d) => (
          <li key={d.date}>
            <button
              type="button"
              className={`pcal__day ${d.price === lowest ? 'pcal__day--low' : ''} ${d.offset === 0 ? 'pcal__day--on' : ''}`}
              disabled={d.disabled}
              aria-pressed={d.offset === 0}
              onClick={() => onPick(d.date)}
            >
              <small>{fmtWeekday(d.date)}</small>
              <b>{fmtDate(d.date)}</b>
              <span>{d.disabled ? '—' : fmt(d.price)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}