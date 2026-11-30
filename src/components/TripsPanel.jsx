import { useRef, useState } from 'react'
import useDialog from '../hooks/useDialog'
import { usePrefs } from '../context/PrefsContext'
import { fmtDate } from '../utils/format'
import './TripsPanel.css'

const when = (ts) =>
  new Date(ts).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' }).replace('.', '')

function describe({ item, search }) {
  return search.mode === 'vuelos'
    ? {
        title: `${search.from} ⇄ ${search.to}`,
        detail: `${fmtDate(search.depart)} – ${fmtDate(search.ret)} · ${item.airline}`,
        price: item.price,
        unit: 'por adulto',
      }
    : {
        title: item.title,
        detail: `${search.place} · ${fmtDate(search.checkIn)} – ${fmtDate(search.checkOut)}`,
        price: item.price,
        unit: 'por noche',
      }
}

export default function TripsPanel({ initialTab, user, onClose, onBook, onSearch, onLogin, onExplore }) {
  const { bookings, removeBooking, favorites, toggleFav, fmt } = usePrefs()
  const [tab, setTab] = useState(initialTab)
  const [confirm, setConfirm] = useState(null)
  const ref = useRef(null)

  useDialog(ref, onClose)

  const mine = user ? bookings.filter((b) => b.owner === user.email || b.email === user.email) : []
  const tabs = [
    ['reservas', 'Reservas', mine.length],
    ['favoritos', 'Favoritos', favorites.length],
  ]

  return (
    <div
      className="tp-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <aside className="tp" role="dialog" aria-modal="true" aria-labelledby="tp-title" tabIndex={-1} ref={ref}>
        <header className="tp__head">
          <h2 id="tp-title">Mis viajes</h2>
          <button type="button" className="bm__close" aria-label="Cerrar" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>

        <div className="tp__tabs" role="tablist">
          {tabs.map(([id, label, count]) => (
            <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
              {label} <span>{count}</span>
            </button>
          ))}
        </div>

        <div className="tp__body" key={tab}>
          {tab === 'reservas' &&
            (!user ? (
              <div className="tp__empty">
                <strong>Ingresá para ver tus reservas</strong>
                <p>Las reservas se guardan en este navegador y se asocian a tu cuenta.</p>
                <button className="pick" onClick={onLogin}>Ingresar</button>
              </div>
            ) : mine.length === 0 ? (
              <div className="tp__empty">
                <strong>Todavía no reservaste nada</strong>
                <p>Cuando confirmes un vuelo o un alquiler, lo vas a ver acá.</p>
                <button className="pick" onClick={onExplore}>Buscar un viaje</button>
              </div>
            ) : (
              <ul className="tp__list">
                {mine.map((b, i) => (
                  <li className="tcard" key={b.code} style={{ '--i': i }}>
                    <div className="tcard__top">
                      <span className="tcard__code">{b.code}</span>
                      <small>Reservada el {when(b.createdAt)}</small>
                    </div>
                    <strong className="tcard__title">{b.title}</strong>
                    <p>{b.detail}</p>
                    <div className="tcard__foot">
                      <b>{fmt(b.total)}</b>
                      {confirm === b.code ? (
                        <span className="tcard__confirm">
                          ¿Cancelar?
                          <button onClick={() => { removeBooking(b.code); setConfirm(null) }}>Sí</button>
                          <button onClick={() => setConfirm(null)}>No</button>
                        </span>
                      ) : (
                        <button className="tcard__link" onClick={() => setConfirm(b.code)}>
                          Cancelar reserva
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ))}

          {tab === 'favoritos' &&
            (favorites.length === 0 ? (
              <div className="tp__empty">
                <strong>No guardaste favoritos</strong>
                <p>Tocá el corazón en cualquier vuelo o alquiler para guardarlo.</p>
                <button className="pick" onClick={onExplore}>Explorar</button>
              </div>
            ) : (
              <ul className="tp__list">
                {favorites.map((entry, i) => {
                  const d = describe(entry)
                  return (
                    <li className="tcard" key={entry.key} style={{ '--i': i }}>
                      <strong className="tcard__title">{d.title}</strong>
                      <p>{d.detail}</p>
                      <div className="tcard__foot">
                        <span>
                          <b>{fmt(d.price)}</b> <small>{d.unit}</small>
                        </span>
                      </div>
                      <div className="tcard__btns">
                        <button className="tcard__link" onClick={() => toggleFav(entry)}>Quitar</button>
                        <button className="tcard__link" onClick={() => onSearch(entry.search)}>Ver resultados</button>
                        <button className="pick" onClick={() => onBook(entry)}>Reservar</button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            ))}
        </div>
      </aside>
    </div>
  )
}