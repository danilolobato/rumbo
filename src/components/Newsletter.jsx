import { useEffect, useRef, useState } from 'react'
import useStored from '../hooks/useStored'
import './Newsletter.css'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Newsletter() {
  const [done, setDone] = useStored('rumbo:newsletter', '')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const onSubmit = (e) => {
    e.preventDefault()
    if (loading) return
    if (!EMAIL.test(email.trim())) {
      setError('Ingresá un email válido')
      return
    }
    setError('')
    setLoading(true)
    timer.current = setTimeout(() => {
      setDone(email.trim())
      setEmail('')
      setLoading(false)
    }, 900)
  }

  return (
    <section className="news">
      <div className="news__box">
        <div>
          <h2>Enterate primero de las ofertas</h2>
          <p>Un mail por semana con los vuelos más baratos desde Buenos Aires.</p>
        </div>

        {done ? (
          <div className="news__done" role="status">
            <svg width="40" height="40" viewBox="0 0 52 52" aria-hidden="true">
              <circle cx="26" cy="26" r="25" fill="#101418" />
              <path d="M15 27l8 8 14-16" fill="none" stroke="#FFD60A" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div>
              <strong>¡Listo! Anotamos {done}</strong>
              <button onClick={() => setDone('')}>Usar otro email</button>
            </div>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate>
            <div className="news__form">
              <input
                type="email"
                placeholder="tu@email.com"
                aria-label="Tu email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setError('')
                }}
              />
              <button type="submit" disabled={loading}>{loading ? 'Enviando…' : 'Suscribirme'}</button>
            </div>
            {error ? (
              <p className="news__error" role="alert">{error}</p>
            ) : (
              <p className="news__hint">Es una demostración: tu email no sale de este navegador.</p>
            )}
          </form>
        )}
      </div>
    </section>
  )
}