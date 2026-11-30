import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import useScrolled from '../hooks/useScrolled'
import { usePrefs } from '../context/PrefsContext'
import './Navbar.css'

const LINKS = ['Inicio', 'Vuelos', 'Alquileres', 'Salidas']

function PlaneIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" />
    </svg>
  )
}

function Currency() {
  const { currency, setCurrency } = usePrefs()
  return (
    <div className="seg" role="group" aria-label="Moneda" title="Cotización de ejemplo: 1 USD = 1.200 ARS">
      {['USD', 'ARS'].map((c) => (
        <button key={c} className={currency === c ? 'on' : ''} aria-pressed={currency === c} onClick={() => setCurrency(c)}>
          {c}
        </button>
      ))}
    </div>
  )
}

function ThemeButton({ className = '' }) {
  const { theme, setTheme } = usePrefs()
  const dark = theme === 'dark'
  return (
    <button
      className={`iconbtn ${className}`}
      aria-label={dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      onClick={() => setTheme(dark ? 'light' : 'dark')}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {dark ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </>
        ) : (
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        )}
      </svg>
    </button>
  )
}

// Según el scroll, decide qué link de la barra corresponde marcar
function sectionFor(mode) {
  const top = (id) => document.getElementById(id)?.getBoundingClientRect().top
  const atBottom =
    window.scrollY > 0 &&
    window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
  const salidas = top('salidas')
  const buscar = top('buscar')

  if (atBottom || (salidas !== undefined && salidas < window.innerHeight * 0.45)) return 'Salidas'
  if (buscar !== undefined && buscar < 120) return mode === 'alquileres' ? 'Alquileres' : 'Vuelos'
  return 'Inicio'
}

export default function Navbar({ mode, user, onNavigate, onAuth, onLogout, onTrips }) {
  const { favorites, bookings } = usePrefs()
  const scrolled = useScrolled(8)
  const [active, setActive] = useState('Inicio')
  const [open, setOpen] = useState(false)
  const [userOpen, setUserOpen] = useState(false)
  const [bar, setBar] = useState({ left: 0, width: 0 })
  const listRef = useRef(null)
  const userRef = useRef(null)

  const firstName = user?.name.split(' ')[0]
  const myBookings = bookings.filter((b) => user && (b.email === user.email || b.owner === user.email)).length

  useEffect(() => {
    const update = () => setActive(sectionFor(mode))
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [mode])

  useLayoutEffect(() => {
    const measure = () => {
      const el = listRef.current?.querySelector('[aria-current="page"]')
      if (el) setBar({ left: el.offsetLeft, width: el.offsetWidth })
    }
    measure()
    window.addEventListener('resize', measure)
    document.fonts?.ready.then(measure)
    return () => window.removeEventListener('resize', measure)
  }, [active])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  useEffect(() => {
    if (!userOpen) return
    const onDown = (e) => {
      if (!userRef.current?.contains(e.target)) setUserOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setUserOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [userOpen])

  const go = (link, e) => {
    e.preventDefault()
    setOpen(false)
    onNavigate(link)
  }

  const auth = (kind) => {
    setOpen(false)
    onAuth(kind)
  }

  const trips = (tab) => {
    setOpen(false)
    setUserOpen(false)
    onTrips(tab)
  }

  return (
    <>
      <header className={`nav ${scrolled ? 'nav--scrolled' : ''}`}>
        <div className="nav__inner">
          <a href="#" className="logo" onClick={(e) => go('Inicio', e)}>
            <span className="logo__badge">
              <PlaneIcon />
            </span>
            Rumbo
          </a>

          <nav aria-label="Principal">
            <ul className="nav__links" ref={listRef}>
              {LINKS.map((link) => (
                <li key={link}>
                  <a href="#" aria-current={active === link ? 'page' : undefined} onClick={(e) => go(link, e)}>
                    {link}
                  </a>
                </li>
              ))}
              <span className="nav__bar" style={{ left: bar.left, width: bar.width }} />
            </ul>
          </nav>

          <div className="nav__actions">
            <div className="nav__tools">
              {onTrips && (
                <button className="iconbtn" aria-label={`Favoritos (${favorites.length})`} onClick={() => trips('favoritos')}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                  {favorites.length > 0 && <span className="badge">{favorites.length}</span>}
                </button>
              )}
              <Currency />
              <ThemeButton className="theme" />
            </div>

            {user ? (
              <div className="user" ref={userRef}>
                <button className="user__btn" aria-haspopup="menu" aria-expanded={userOpen} onClick={() => setUserOpen(!userOpen)}>
                  <span className="user__avatar">{firstName.charAt(0).toUpperCase()}</span>
                  <span className="user__name">{firstName}</span>
                </button>

                {userOpen && (
                  <div className="user__menu" role="menu">
                    <div className="user__info">
                      <strong>{user.name}</strong>
                      <small>{user.email}</small>
                    </div>
                    {onTrips && (
                      <button role="menuitem" onClick={() => trips('reservas')}>
                        Mis reservas {myBookings > 0 && <span className="user__count">{myBookings}</span>}
                      </button>
                    )}
                    <button
                      role="menuitem"
                      onClick={() => {
                        setUserOpen(false)
                        onLogout()
                      }}
                    >
                      Cerrar sesión
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <button className="nav__login" onClick={() => auth('login')}>Ingresar</button>
                <button className="nav__cta" onClick={() => auth('register')}>Crear cuenta</button>
              </>
            )}

            <button className={`burger ${open ? 'burger--open' : ''}`} aria-label="Abrir menú" aria-expanded={open} onClick={() => setOpen(!open)}>
              <span />
            </button>
          </div>
        </div>
      </header>

      <div className={`menu ${open ? 'menu--open' : ''}`}>
        {LINKS.map((link, i) => (
          <a key={link} href="#" style={{ '--i': i }} aria-current={active === link ? 'page' : undefined} onClick={(e) => go(link, e)}>
            {link}
          </a>
        ))}

        <div className="menu__auth" style={{ '--i': LINKS.length }}>
          {onTrips && (
            <button className="menu__btn" onClick={() => trips('favoritos')}>
              Favoritos ({favorites.length})
            </button>
          )}
          {onTrips && user && (
            <button className="menu__btn" onClick={() => trips('reservas')}>
              Mis reservas ({myBookings})
            </button>
          )}
          {user ? (
            <button
              className="menu__btn"
              onClick={() => {
                setOpen(false)
                onLogout()
              }}
            >
              Cerrar sesión ({firstName})
            </button>
          ) : (
            <>
              <button className="menu__btn menu__btn--primary" onClick={() => auth('register')}>Crear cuenta</button>
              <button className="menu__btn" onClick={() => auth('login')}>Ingresar</button>
            </>
          )}
        </div>

        <div className="menu__prefs">
          <Currency />
          <ThemeButton />
        </div>
      </div>
    </>
  )
}