import { useMemo, useState } from 'react'
import Scene from './Scene'
import { cheapestPrice } from '../data/flights'
import { addDays } from '../utils/dates'
import { plural } from '../utils/format'
import { usePrefs } from '../context/PrefsContext'
import './Destinations.css'

const DESTINATIONS = [
  { city: 'Bariloche', note: 'Nieve y lagos', kind: 'mountain', tone: '#CFE0FF' },
  { city: 'Mendoza', note: 'Bodegas y cordillera', kind: 'house', tone: '#FFD9CF' },
  { city: 'Río de Janeiro', note: 'Playa y morro', kind: 'beach', tone: '#D8F5E4' },
  { city: 'Miami', note: 'Sol todo el año', kind: 'beach', tone: '#FFE9A0' },
  { city: 'Madrid', note: 'Tapas y museos', kind: 'city', tone: '#FFE9A0' },
  { city: 'Roma', note: 'Historia en cada calle', kind: 'city', tone: '#FFD9CF' },
  { city: 'Nueva York', note: 'La ciudad que no duerme', kind: 'city', tone: '#E7DDFF' },
  { city: 'Ushuaia', note: 'El fin del mundo', kind: 'mountain', tone: '#E7DDFF' },
]

export default function Destinations({ onPick }) {
  const { fmt } = usePrefs()
  const [budget, setBudget] = useState(null)

  const list = useMemo(() => {
    const base = { from: 'Buenos Aires', depart: addDays(14), ret: addDays(21) }
    return DESTINATIONS.map((d) => ({ ...d, price: cheapestPrice({ ...base, to: d.city }) })).sort(
      (a, b) => a.price - b.price
    )
  }, [])

  const lo = list[0].price
  const hi = list[list.length - 1].price
  const limit = budget ?? hi
  const visible = list.filter((d) => d.price <= limit)

  return (
    <section className="dest" id="destinos">
      <div className="dest__top">
        <div className="dest__head">
          <h2>Para escaparse un fin de semana</h2>
          <p>Elegí uno y buscamos vuelos desde Buenos Aires, ida y vuelta.</p>
        </div>

        <label className="dest__budget">
          <span>
            Presupuesto hasta <b>{fmt(limit)}</b>
          </span>
          <input
            type="range"
            min={lo}
            max={hi}
            step={5}
            value={limit}
            onChange={(e) => setBudget(Number(e.target.value))}
          />
          <small>{plural(visible.length, 'destino', 'destinos')} de {list.length}</small>
        </label>
      </div>

      {visible.length ? (
        <ul className="dest__grid">
          {visible.map((d, i) => (
            <li key={d.city} style={{ '--i': i }}>
              <button className="dcard" onClick={() => onPick(d.city)}>
                <Scene kind={d.kind} tone={d.tone} />
                <span className="dcard__price">Desde {fmt(d.price)}</span>
                <span className="dcard__info">
                  <strong>{d.city}</strong>
                  <small>{d.note}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="dest__empty">
          <strong>Ningún destino entra en ese presupuesto</strong>
          <button className="pick" onClick={() => setBudget(null)}>Ver todos</button>
        </div>
      )}
    </section>
  )
}