import { useRef, useState } from 'react'
import { Input } from './BookingModal'
import useDialog from '../hooks/useDialog'
import { login, register } from '../utils/auth'
import './AuthModal.css'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function AuthModal({ initialMode = 'login', onClose, onAuth }) {
  const [mode, setMode] = useState(initialMode)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const dialogRef = useRef(null)

  useDialog(dialogRef, onClose, loading)

  const isRegister = mode === 'register'

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setErrors((er) => ({ ...er, [key]: undefined, form: undefined }))
  }

  const switchMode = () => {
    setMode(isRegister ? 'login' : 'register')
    setErrors({})
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (loading) return

    const found = {}
    if (isRegister && form.name.trim().length < 2) found.name = 'Ingresá tu nombre'
    if (!EMAIL.test(form.email.trim())) found.email = 'Ingresá un email válido'
    if (isRegister && form.password.length < 6) found.password = 'Usá al menos 6 caracteres'
    if (!isRegister && !form.password) found.password = 'Ingresá tu contraseña'

    setErrors(found)
    if (Object.keys(found).length) return

    setLoading(true)
    try {
      await new Promise((r) => setTimeout(r, 700))
      const user = isRegister ? await register(form) : await login(form)
      onAuth(user)
    } catch (err) {
      setErrors({ form: err.message })
      setLoading(false)
    }
  }

  return (
    <div
      className="bm-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !loading) onClose()
      }}
    >
      <div
        className="bm auth"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        tabIndex={-1}
        ref={dialogRef}
      >
        <header className="bm__head">
          <h2 id="auth-title">{isRegister ? 'Crear cuenta' : 'Ingresar'}</h2>
          <button type="button" className="bm__close" aria-label="Cerrar" onClick={onClose} disabled={loading}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>

        <form onSubmit={onSubmit} noValidate className="bm__form">
          <div className="bm__body" key={mode}>
            <p className="bm-lead">
              {isRegister
                ? 'Es una cuenta de demostración: se guarda solo en este navegador. No uses una contraseña real.'
                : 'Entrá con tu email y contraseña.'}
            </p>

            <div className="auth__fields">
              {isRegister && (
                <Input
                  label="Nombre"
                  value={form.name}
                  error={errors.name}
                  onChange={set('name')}
                  autoComplete="name"
                  autoFocus
                />
              )}
              <Input
                label="Email"
                type="email"
                value={form.email}
                error={errors.email}
                onChange={set('email')}
                autoComplete="email"
                autoFocus={!isRegister}
              />
              <Input
                label="Contraseña"
                type="password"
                value={form.password}
                error={errors.password}
                onChange={set('password')}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
              />
            </div>

            {errors.form && (
              <p className="auth__error" role="alert">
                {errors.form}
              </p>
            )}
          </div>

          <footer className="bm__foot auth__foot">
            <button type="button" className="auth__switch" onClick={switchMode} disabled={loading}>
              {isRegister ? '¿Ya tenés cuenta? Ingresá' : '¿No tenés cuenta? Creá una'}
            </button>
            <button type="submit" className="bm-btn" disabled={loading}>
              {loading && <i className="bm-spin" />}
              {isRegister ? 'Crear cuenta' : 'Ingresar'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  )
}