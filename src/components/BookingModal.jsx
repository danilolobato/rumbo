import { useEffect, useId, useRef, useState } from 'react'
import useDialog from '../hooks/useDialog'
import { usePrefs } from '../context/PrefsContext'
import { dayOffset, fmtDate, fmtDuration, fmtTime, plural } from '../utils/format'
import { CHILD_RATE, paxLabel } from '../utils/pricing'
import './BookingModal.css'

const STEPS = ['Resumen', 'Tus datos', 'Listo']
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

const makeCode = () =>
  'RB-' + Array.from({ length: 6 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('')

function getPricing(item, search, isFlight, fmt) {
  let lines
  if (isFlight) {
    const { adults, children } = search
    lines = [[`${plural(adults, 'adulto', 'adultos')} × ${fmt(item.price)}`, Math.round(item.price * adults)]]
    if (children) {
      lines.push([
        `${plural(children, 'niño', 'niños')} × ${fmt(item.price * CHILD_RATE)}`,
        Math.round(item.price * CHILD_RATE * children),
      ])
    }
    const base = lines.reduce((sum, [, v]) => sum + v, 0)
    lines.push(['Tasas e impuestos', Math.round(base * 0.12)])
  } else {
    lines = [
      [`${fmt(item.price)} × ${plural(item.nights, 'noche', 'noches')}`, item.total],
      ['Tarifa de servicio', Math.round(item.total * 0.1)],
    ]
  }
  return { lines, total: lines.reduce((sum, [, v]) => sum + v, 0) }
}

export function Input({ label, error, ...props }) {
  const id = useId()
  return (
    <div className={`field ${error ? 'field--error' : ''}`}>
      <label className="field__label" htmlFor={id}>{label}</label>
      <input id={id} className="field__input" {...props} />
      {error && <span className="field__error">{error}</span>}
    </div>
  )
}

export default function BookingModal({ selection, user, onClose }) {
  const { fmt, addBooking } = usePrefs()
  const { item, search } = selection
  const isFlight = search.mode === 'vuelos'
  const pricing = getPricing(item, search, isFlight, fmt)
  const title = isFlight ? `${item.from} ⇄ ${item.to}` : item.title

  const [step, setStep] = useState(0)
  const [form, setForm] = useState({
    name: user?.name.split(' ')[0] ?? '',
    lastName: user?.name.split(' ').slice(1).join(' ') ?? '',
    email: user?.email ?? '',
    doc: '',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [code, setCode] = useState('')
  const dialogRef = useRef(null)
  const timer = useRef(null)

  useDialog(dialogRef, onClose, loading)
  useEffect(() => () => clearTimeout(timer.current), [])

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setErrors((er) => ({ ...er, [key]: undefined }))
  }

  const validate = () => {
    const e = {}
    if (form.name.trim().length < 2) e.name = 'Ingresá tu nombre'
    if (form.lastName.trim().length < 2) e.lastName = 'Ingresá tu apellido'
    if (!EMAIL.test(form.email.trim())) e.email = 'Ingresá un email válido'
    if (isFlight && !/^\d{7,9}$/.test(form.doc.replace(/\./g, ''))) {
      e.doc = 'Ingresá tu DNI (7 a 9 números)'
    }
    return e
  }

  const onSubmit = (e) => {
    e.preventDefault()
    if (loading) return

    if (step === 0) return setStep(1)
    if (step === 2) return onClose()

    const found = validate()
    setErrors(found)
    if (Object.keys(found).length) return

    setLoading(true)
    timer.current = setTimeout(() => {
      const newCode = makeCode()
      addBooking({
        code: newCode,
        owner: user?.email ?? null,
        email: form.email.trim().toLowerCase(),
        name: `${form.name.trim()} ${form.lastName.trim()}`,
        mode: search.mode,
        title,
        detail: isFlight
          ? `${fmtDate(search.depart)} – ${fmtDate(search.ret)} · ${item.airline}`
          : `${fmtDate(search.checkIn)} – ${fmtDate(search.checkOut)} · ${plural(item.nights, 'noche', 'noches')}`,
        total: pricing.total,
        createdAt: Date.now(),
      })
      setCode(newCode)
      setLoading(false)
      setStep(2)
    }, 1300)
  }

  const legs = isFlight
    ? [
        ['Ida', item.out, search.depart, item.from, item.to],
        ['Vuelta', item.back, search.ret, item.to, item.from],
      ]
    : []

  return (
    <div
      className="bm-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !loading) onClose()
      }}
    >
      <div className="bm" role="dialog" aria-modal="true" aria-labelledby="bm-title" tabIndex={-1} ref={dialogRef}>
        <header className="bm__head">
          <h2 id="bm-title">{step === 2 ? 'Reserva confirmada' : title}</h2>
          <button type="button" className="bm__close" aria-label="Cerrar" onClick={onClose} disabled={loading}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>

        <ol className="bm-steps" aria-label="Progreso">
          {STEPS.map((s, i) => (
            <li key={s} className={i <= step ? 'on' : ''} aria-current={i === step ? 'step' : undefined}>
              {s}
            </li>
          ))}
        </ol>

        <form onSubmit={onSubmit} noValidate className="bm__form">
          <div className="bm__body" key={step}>
            {step === 0 && (
              <>
                {isFlight ? (
                  legs.map(([label, leg, date, a, b]) => {
                    const next = dayOffset(leg.arr)
                    return (
                      <div className="bm-leg" key={label}>
                        <small className="bm-leg__label">{label} · {fmtDate(date)} · {leg.code}</small>
                        <div className="bm-route">
                          <div>
                            <b>{fmtTime(leg.dep)}</b>
                            <small>{a}</small>
                          </div>
                          <div className="bm-route__mid">
                            <small>{fmtDuration(leg.duration)}</small>
                            <span />
                            <small>{leg.stops === 0 ? 'Directo' : plural(leg.stops, 'escala', 'escalas')}</small>
                          </div>
                          <div>
                            <b>
                              {fmtTime(leg.arr)}
                              {next > 0 && <sup>+{next}</sup>}
                            </b>
                            <small>{b}</small>
                          </div>
                        </div>
                      </div>
                    )
                  })
                ) : (
                  <p className="bm-lead">
                    {item.type} en {item.zone}, {search.place}. Puntaje {item.rating.toFixed(1)} ({plural(item.reviews, 'reseña', 'reseñas')}).
                  </p>
                )}

                <ul className="bm-facts">
                  {isFlight ? (
                    <>
                      <li><span>Aerolínea</span><b>{item.airline}</b></li>
                      <li><span>Pasajeros</span><b>{paxLabel(search.adults, search.children)}</b></li>
                    </>
                  ) : (
                    <>
                      <li><span>Check-in</span><b>{fmtDate(search.checkIn)}</b></li>
                      <li><span>Check-out</span><b>{fmtDate(search.checkOut)}</b></li>
                      <li><span>Huéspedes</span><b>{paxLabel(search.adults, search.children)}</b></li>
                      <li><span>Camas</span><b>{item.beds}</b></li>
                    </>
                  )}
                </ul>

                <ul className="bm-price">
                  {pricing.lines.map(([label, value]) => (
                    <li key={label}><span>{label}</span><b>{fmt(value)}</b></li>
                  ))}
                  <li className="bm-price__total"><span>Total</span><b>{fmt(pricing.total)}</b></li>
                </ul>
              </>
            )}

            {step === 1 && (
              <>
                <p className="bm-lead">Datos del titular de la reserva.</p>
                <div className="bm-form">
                  <Input label="Nombre" value={form.name} error={errors.name} onChange={set('name')} autoComplete="given-name" autoFocus />
                  <Input label="Apellido" value={form.lastName} error={errors.lastName} onChange={set('lastName')} autoComplete="family-name" />
                  <div className="bm-form__full">
                    <Input label="Email" type="email" value={form.email} error={errors.email} onChange={set('email')} autoComplete="email" />
                  </div>
                  {isFlight && (
                    <div className="bm-form__full">
                      <Input label="DNI" inputMode="numeric" value={form.doc} error={errors.doc} onChange={set('doc')} placeholder="Sin puntos" />
                    </div>
                  )}
                </div>
              </>
            )}

            {step === 2 && (
              <div className="bm-done">
                <svg className="bm-check" viewBox="0 0 52 52" aria-hidden="true">
                  <circle cx="26" cy="26" r="25" />
                  <path d="M15 27l8 8 14-16" />
                </svg>
                <h3>¡Todo listo, {form.name.trim()}!</h3>
                <p>Los detalles se enviarían a <b>{form.email.trim()}</b>.</p>

                <div className="bm-ticket">
                  <small>Código de reserva</small>
                  <strong>{code}</strong>
                  <span>{title} · {fmt(pricing.total)}</span>
                </div>

                <p className="bm-note">
                  {user
                    ? 'La guardamos en Mis reservas. '
                    : 'Para verla después, creá una cuenta con este mismo email. '}
                  Es una reserva simulada: no se cobra nada.
                </p>
              </div>
            )}
          </div>

          <footer className="bm__foot">
            {step < 2 && (
              <div className="bm__total">
                <small>Total</small>
                <b>{fmt(pricing.total)}</b>
              </div>
            )}
            <div className="bm__actions">
              {step === 1 && (
                <button type="button" className="bm-btn bm-btn--ghost" onClick={() => setStep(0)} disabled={loading}>
                  Volver
                </button>
              )}
              <button type="submit" className="bm-btn" disabled={loading}>
                {loading && <i className="bm-spin" />}
                {step === 0 && 'Continuar'}
                {step === 1 && (loading ? 'Confirmando…' : 'Confirmar reserva')}
                {step === 2 && 'Cerrar'}
              </button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  )
}