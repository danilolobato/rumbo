import { useEffect, useMemo, useRef, useState } from 'react'
import FlightCard from './FlightCard'
import StayCard from './StayCard'
import PriceCalendar from './PriceCalendar'
import { generateFlights } from '../data/flights'
import { generateStays, TYPES } from '../data/stays'
import { diffDays, nightsBetween, shiftISO } from '../utils/dates'
import { fmtDate, plural } from '../utils/format'
import { favKey, paxLabel } from '../utils/pricing'
import { usePrefs } from '../context/PrefsContext'
import './Results.css'

const FLIGHT_CHIPS = [['all', 'Todos'], ['direct', 'Directos'], ['stops', 'Con escalas']]
const STAY_CHIPS = [['all', 'Todos'], ...TYPES.map((t) => [t, t])]
const BANDS = [['all', 'Cualquier hora'], ['morning', 'Mañana'], ['afternoon', 'Tarde'], ['night', 'Noche']]
const FLIGHT_SORTS = [['price', 'Precio'], ['duration', 'Duración'], ['dep', 'Salida']]
const STAY_SORTS = [['price', 'Precio'], ['rating', 'Puntaje']]

const bandOf = (min) => (min < 720 ? 'morning' : min < 1140 ? 'afternoon' : 'night')
const total = (f) => f.out.duration + f.back.duration

const SORTERS = {
  price: (a, b) => a.price - b.price,
  duration: (a, b) => total(a) - total(b),
  dep: (a, b) => a.out.dep - b.out.dep,
  rating: (a, b) => b.rating - a.rating,
}

export default function Results({ search, onSelect, onChangeSearch }) {
  const { fmt, isFav, toggleFav } = usePrefs()
  const isFlights = search.mode === 'vuelos'
  const ref = useRef(null)

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [sort, setSort] = useState('price')
  const [kind, setKind] = useState('all')
  const [band, setBand] = useState('all')
  const [airline, setAirline] = useState('all')
  const [maxPrice, setMaxPrice] = useState(0)

  // Cada búsqueda nueva: muestra "cargando" y genera datos
  useEffect(() => {
    setLoading(true)

    const rect = ref.current?.getBoundingClientRect()
    if (rect && (rect.top < 0 || rect.top > window.innerHeight * 0.5)) {
      ref.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }

    const id = setTimeout(() => {
      const data = isFlights ? generateFlights(search) : generateStays(search)
      setItems(data)
      setKind('all')
      setBand('all')
      setAirline('all')
      setSort('price')
      setMaxPrice(Math.max(...data.map((d) => d.price)))
      setLoading(false)
    }, 900)

    return () => clearTimeout(id)
  }, [search, isFlights])

  const [lo, hi] = useMemo(() => {
    const prices = items.map((i) => i.price)
    return prices.length ? [Math.min(...prices), Math.max(...prices)] : [0, 0]
  }, [items])

  const airlines = useMemo(
    () => (isFlights ? [...new Set(items.map((f) => f.airline))] : []),
    [items, isFlights]
  )

  const visible = useMemo(() => {
    let list = items.filter((i) => i.price <= maxPrice)
    if (isFlights) {
      if (kind === 'direct') list = list.filter((f) => f.out.stops === 0 && f.back.stops === 0)
      if (kind === 'stops') list = list.filter((f) => f.out.stops > 0 || f.back.stops > 0)
      if (band !== 'all') list = list.filter((f) => bandOf(f.out.dep) === band)
      if (airline !== 'all') list = list.filter((f) => f.airline === airline)
    } else if (kind !== 'all') {
      list = list.filter((s) => s.type === kind)
    }
    return [...list].sort(SORTERS[sort])
  }, [items, maxPrice, kind, band, airline, sort, isFlights])

  const cheapest = isFlights && visible.length ? visible.reduce((a, b) => (b.price < a.price ? b : a)).id : null
  const fastest = isFlights && visible.length ? visible.reduce((a, b) => (total(b) < total(a) ? b : a)).id : null

  const reset = () => {
    setKind('all')
    setBand('all')
    setAirline('all')
    setMaxPrice(hi)
  }

  const pickDay = (date) => {
    const delta = diffDays(search.depart, date)
    onChangeSearch({ ...search, depart: date, ret: shiftISO(search.ret, delta) })
  }

  const title = isFlights ? `${search.from} ⇄ ${search.to}` : `Alquileres en ${search.place}`
  const subtitle = isFlights
    ? `${fmtDate(search.depart)} – ${fmtDate(search.ret)} · ${paxLabel(search.adults, search.children)}`
    : `${fmtDate(search.checkIn)} – ${fmtDate(search.checkOut)} · ${plural(nightsBetween(search.checkIn, search.checkOut), 'noche', 'noches')} · ${paxLabel(search.adults, search.children)}`

  const chips = isFlights ? FLIGHT_CHIPS : STAY_CHIPS
  const sorts = isFlights ? FLIGHT_SORTS : STAY_SORTS
  const listKey = `${sort}-${kind}-${band}-${airline}`

  return (
    <section className="results" ref={ref} aria-live="polite">
      <div className="results__head">
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>

      {isFlights && <PriceCalendar search={search} onPick={pickDay} />}

      {loading ? (
        <ul className="list" aria-label="Cargando resultados">
          {[0, 1, 2, 3].map((n) => (
            <li key={n} className="skeleton" style={{ '--i': n }} />
          ))}
        </ul>
      ) : (
        <>
          <div className="controls">
            <div className="chips" role="group" aria-label="Filtrar">
              {chips.map(([value, label]) => (
                <button key={value} className={`chip ${kind === value ? 'chip--on' : ''}`} aria-pressed={kind === value} onClick={() => setKind(value)}>
                  {label}
                </button>
              ))}
            </div>

            {isFlights && (
              <>
                <div className="chips" role="group" aria-label="Horario de ida">
                  {BANDS.map(([value, label]) => (
                    <button key={value} className={`chip ${band === value ? 'chip--on' : ''}`} aria-pressed={band === value} onClick={() => setBand(value)}>
                      {label}
                    </button>
                  ))}
                </div>

                <label className="select-wrap">
                  <span>Aerolínea</span>
                  <select className="select" value={airline} onChange={(e) => setAirline(e.target.value)}>
                    <option value="all">Todas</option>
                    {airlines.map((a) => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                </label>
              </>
            )}

            <label className="range">
              <span>
                Hasta <b>{fmt(maxPrice)}</b>
                {!isFlights && ' por noche'}
              </span>
              <input type="range" min={lo} max={hi} step={5} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} />
            </label>

            <div className="sort" role="group" aria-label="Ordenar por">
              <span>Ordenar</span>
              {sorts.map(([value, label]) => (
                <button key={value} className={`sort__btn ${sort === value ? 'sort__btn--on' : ''}`} aria-pressed={sort === value} onClick={() => setSort(value)}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <p className="count">{plural(visible.length, 'resultado', 'resultados')}</p>

          {visible.length ? (
            <ul className="list" key={listKey}>
              {visible.map((item, i) => {
                const key = favKey(search, item)
                const common = {
                  index: i,
                  fav: isFav(key),
                  onFav: () => toggleFav({ key, item, search }),
                  onSelect,
                }
                return isFlights ? (
                  <FlightCard
                    key={item.id}
                    flight={item}
                    search={search}
                    tag={item.id === cheapest ? 'Más barato' : item.id === fastest ? 'Más rápido' : null}
                    {...common}
                  />
                ) : (
                  <StayCard key={item.id} stay={item} {...common} />
                )
              })}
            </ul>
          ) : (
            <div className="empty">
              <strong>No hay resultados con esos filtros</strong>
              <p>Probá subiendo el precio máximo o cambiando los filtros.</p>
              <button className="pick" onClick={reset}>Quitar filtros</button>
            </div>
          )}
        </>
      )}
    </section>
  )
}