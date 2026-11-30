import { useEffect, useState } from 'react'
import FlipText from './FlipText'
import useClock from '../hooks/useClock'
import { DEPARTURES, STATUS } from '../data/departures'
import './Departures.css'

export default function Departures() {
  const [rows, setRows] = useState(DEPARTURES)
  const clock = useClock()

  // Cada 3,5 segundos cambia el estado de un vuelo al azar
  useEffect(() => {
    const id = setInterval(() => {
      setRows((prev) => {
        const i = Math.floor(Math.random() * prev.length)
        const options = Object.keys(STATUS).filter((s) => s !== prev[i].status)
        const status = options[Math.floor(Math.random() * options.length)]
        return prev.map((r, idx) => (idx === i ? { ...r, status } : r))
      })
    }, 3500)
    return () => clearInterval(id)
  }, [])

  return (
    <section className="departures" id="salidas">
      <div className="departures__head">
        <h2>Salen hoy desde Buenos Aires</h2>
        <p>Datos de ejemplo. El tablero se actualiza solo.</p>
      </div>

      <div className="board" role="table" aria-label="Salidas de hoy">
        <div className="board__top">
          <span className="board__live">
            <i /> En vivo
          </span>
          <span className="board__title">Salidas</span>
          <span className="board__clock">{clock}</span>
        </div>

        <div className="board__cols" role="row">
          <span>Hora</span>
          <span>Destino</span>
          <span className="hide-sm">Vuelo</span>
          <span>Puerta</span>
          <span>Estado</span>
        </div>

        {rows.map((r) => {
          const s = STATUS[r.status]
          return (
            <div className="board__row" role="row" key={r.id}>
              <span className="board__time">{r.time}</span>
              <span className="board__city">
                <FlipText text={r.city.toUpperCase()} />
                <small>{r.code}</small>
              </span>
              <span className="hide-sm">{r.flight}</span>
              <span className="board__gate">{r.gate}</span>
              <span className={`board__status board__status--${s.tone}`}>
                <i />
                <FlipText text={s.label.toUpperCase()} />
              </span>
            </div>
          )
        })}
      </div>
    </section>
  )
}