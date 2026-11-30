import { useEffect, useState } from 'react'
import CityField from './CityField'
import DateField from './DateField'
import PaxField from './PaxField'
import { addDays, today } from '../utils/dates'
import './SearchCard.css'

const PlaneIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" />
  </svg>
)

const HomeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
  </svg>
)

const ArrowIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17L17 7M8 7h9v9" />
  </svg>
)

const pax = (s) => ({ adults: s.adults, kids: s.children })

export default function SearchCard({ onSearch, mode, setMode, initial }) {
  const f = initial?.mode === 'vuelos' ? initial : null
  const s = initial?.mode === 'alquileres' ? initial : null

  const [errors, setErrors] = useState({})
  const [attempt, setAttempt] = useState(0)

  // Vuelos
  const [from, setFrom] = useState(f?.from ?? 'Buenos Aires')
  const [to, setTo] = useState(f?.to ?? '')
  const [depart, setDepart] = useState(f?.depart ?? addDays(14))
  const [ret, setRet] = useState(f?.ret ?? addDays(21))
  const [flyPax, setFlyPax] = useState(f ? pax(f) : { adults: 1, kids: 0 })
  const [swapped, setSwapped] = useState(false)

  // Alquileres
  const [place, setPlace] = useState(s?.place ?? '')
  const [checkIn, setCheckIn] = useState(s?.checkIn ?? addDays(14))
  const [checkOut, setCheckOut] = useState(s?.checkOut ?? addDays(19))
  const [stayPax, setStayPax] = useState(s ? pax(s) : { adults: 2, kids: 0 })

  // Si la búsqueda cambia desde afuera (destino, calendario, URL), el formulario la refleja
  useEffect(() => {
    if (!initial) return
    if (initial.mode === 'vuelos') {
      setFrom(initial.from)
      setTo(initial.to)
      setDepart(initial.depart)
      setRet(initial.ret)
      setFlyPax(pax(initial))
    } else {
      setPlace(initial.place)
      setCheckIn(initial.checkIn)
      setCheckOut(initial.checkOut)
      setStayPax(pax(initial))
    }
  }, [initial])

  const clear = (key) => setErrors((e) => ({ ...e, [key]: undefined }))

  const swap = () => {
    setFrom(to)
    setTo(from)
    setSwapped((v) => !v)
  }

  const submit = () => {
    const next = {}
    if (mode === 'vuelos') {
      if (!from) next.from = 'Elegí un origen'
      if (!to) next.to = 'Elegí un destino'
      else if (from === to) next.to = 'Tiene que ser distinto al origen'
    } else if (!place) {
      next.place = 'Elegí dónde alojarte'
    }

    setErrors(next)
    setAttempt((a) => a + 1)
    if (Object.keys(next).length) return

    if (mode === 'vuelos') {
      const { adults, kids } = flyPax
      onSearch({ mode, from, to, depart, ret, adults, children: kids, passengers: adults + kids })
    } else {
      const { adults, kids } = stayPax
      onSearch({ mode, place, checkIn, checkOut, adults, children: kids, guests: adults + kids })
    }
  }

  // Cambiar la key reinicia la animación de "temblor" si el error se repite
  const k = (name) => (errors[name] ? `${name}-${attempt}` : name)

  return (
    <section className="search" id="buscar" aria-label="Buscador">
      <div className="tabs" role="tablist" data-mode={mode}>
        <span className="tabs__thumb" />
        <button role="tab" aria-selected={mode === 'vuelos'} className="tabs__tab" onClick={() => setMode('vuelos')}>
          <PlaneIcon /> Vuelos
        </button>
        <button role="tab" aria-selected={mode === 'alquileres'} className="tabs__tab" onClick={() => setMode('alquileres')}>
          <HomeIcon /> Alquileres
        </button>
      </div>

      {mode === 'vuelos' ? (
        <div className="search__grid search__grid--flights" key="vuelos">
          <CityField
            key={k('from')}
            label="Origen"
            placeholder="¿Desde dónde?"
            value={from}
            error={errors.from}
            onChange={(v) => { setFrom(v); clear('from') }}
          >
            <button type="button" className={`swap ${swapped ? 'swap--on' : ''}`} aria-label="Invertir origen y destino" onClick={swap}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M7 4L3 8l4 4M3 8h18M17 20l4-4-4-4M21 16H3" />
              </svg>
            </button>
          </CityField>
          <CityField
            key={k('to')}
            label="Destino"
            placeholder="¿A dónde vas?"
            value={to}
            error={errors.to}
            onChange={(v) => { setTo(v); clear('to') }}
          />
          <DateField label="Ida" value={depart} min={today()} onChange={(v) => { setDepart(v); if (ret < v) setRet(v) }} />
          <DateField label="Vuelta" value={ret} min={depart} onChange={setRet} />
          <PaxField label="Pasajeros" adults={flyPax.adults} kids={flyPax.kids} onChange={setFlyPax} />
          <button type="button" className="go" onClick={submit}>
            Buscar <ArrowIcon />
          </button>
        </div>
      ) : (
        <div className="search__grid search__grid--stays" key="alquileres">
          <CityField
            key={k('place')}
            label="Destino"
            placeholder="¿Dónde te alojás?"
            value={place}
            error={errors.place}
            onChange={(v) => { setPlace(v); clear('place') }}
          />
          <DateField label="Check-in" value={checkIn} min={today()} onChange={(v) => { setCheckIn(v); if (checkOut <= v) setCheckOut(v) }} />
          <DateField label="Check-out" value={checkOut} min={checkIn} onChange={setCheckOut} />
          <PaxField label="Huéspedes" adults={stayPax.adults} kids={stayPax.kids} onChange={setStayPax} />
          <button type="button" className="go" onClick={submit}>
            Buscar <ArrowIcon />
          </button>
        </div>
      )}
    </section>
  )
}