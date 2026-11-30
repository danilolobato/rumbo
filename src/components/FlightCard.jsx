import HeartButton from './HeartButton'
import { usePrefs } from '../context/PrefsContext'
import { dayOffset, fmtDate, fmtDuration, fmtTime, plural } from '../utils/format'
import { baseTotal } from '../utils/pricing'

function Leg({ label, date, leg, from, to }) {
  const next = dayOffset(leg.arr)
  const stops = leg.stops === 0 ? 'Directo' : plural(leg.stops, 'escala', 'escalas')

  return (
    <div className="leg">
      <span className="leg__label">{label} · {fmtDate(date)}</span>
      <div className="flight__route">
        <div className="flight__point">
          <b>{fmtTime(leg.dep)}</b>
          <small>{from}</small>
        </div>

        <div className="flight__line">
          <small>{fmtDuration(leg.duration)}</small>
          <span className="flight__track">
            {Array.from({ length: leg.stops }, (_, i) => (
              <i key={i} style={{ left: `${((i + 1) * 100) / (leg.stops + 1)}%` }} />
            ))}
          </span>
          <small className={leg.stops === 0 ? 'is-direct' : ''}>{stops}</small>
        </div>

        <div className="flight__point">
          <b>
            {fmtTime(leg.arr)}
            {next > 0 && <sup>+{next}</sup>}
          </b>
          <small>{to}</small>
        </div>
      </div>
    </div>
  )
}

export default function FlightCard({ flight: f, search, tag, index, fav, onFav, onSelect }) {
  const { fmt } = usePrefs()
  const people = search.adults + search.children

  return (
    <li className="rcard rcard--flight" style={{ '--i': Math.min(index, 8) }}>
      <div className="flight__airline">
        <strong>{f.airline}</strong>
        <small>{f.out.code} · {f.back.code}</small>
        {tag && <span className="tag">{tag}</span>}
      </div>

      <div className="flight__legs">
        <Leg label="Ida" date={search.depart} leg={f.out} from={f.from} to={f.to} />
        <Leg label="Vuelta" date={search.ret} leg={f.back} from={f.to} to={f.from} />
      </div>

      <div className="rcard__buy">
        <div className="price-block">
          <b>{fmt(f.price)}</b>
          <small>por adulto · ida y vuelta</small>
          {people > 1 && <small>{fmt(baseTotal(f.price, search.adults, search.children))} en total</small>}
        </div>
        <HeartButton on={fav} onClick={onFav} />
        <button className="pick" onClick={() => onSelect?.(f)}>Elegir</button>
      </div>
    </li>
  )
}