import { useEffect, useRef, useState } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Results from './components/Results'
import Destinations from './components/Destinations'
import Features from './components/Features'
import Departures from './components/Departures'
import Faq from './components/Faq'
import Newsletter from './components/Newsletter'
import Footer from './components/Footer'
import BookingModal from './components/BookingModal'
import AuthModal from './components/AuthModal'
import TripsPanel from './components/TripsPanel'
import Toast from './components/Toast'
import { getSession, logout } from './utils/auth'
import { addDays } from './utils/dates'
import { readSearch, writeSearch } from './utils/url'

export default function App() {
  const [initialSearch] = useState(readSearch)
  const [mode, setMode] = useState(initialSearch?.mode ?? 'vuelos')
  const [search, setSearch] = useState(initialSearch)
  const [selection, setSelection] = useState(null)
  const [user, setUser] = useState(getSession)
  const [authMode, setAuthMode] = useState(null)
  const [trips, setTrips] = useState(null)
  const [toast, setToast] = useState('')
  const timer = useRef(null)

  // La búsqueda queda en la URL para poder compartirla
  useEffect(() => {
    writeSearch(search)
  }, [search])

  const notify = (message) => {
    setToast(message)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(''), 3200)
  }

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  const navigate = (link) => {
    if (link === 'Inicio') window.scrollTo({ top: 0, behavior: 'smooth' })
    else if (link === 'Vuelos' || link === 'Alquileres') {
      setMode(link.toLowerCase())
      scrollTo('buscar')
    } else if (link === 'Salidas') scrollTo('salidas')
    else if (link === 'Preguntas') scrollTo('preguntas')
  }

  const pickDestination = (city) => {
    setMode('vuelos')
    setSearch({
      mode: 'vuelos',
      from: 'Buenos Aires',
      to: city,
      depart: addDays(14),
      ret: addDays(21),
      adults: 1,
      children: 0,
      passengers: 1,
    })
  }

  const handleAuth = (account) => {
    setUser(account)
    setAuthMode(null)
    notify(`Hola, ${account.name.split(' ')[0]}`)
  }

  const handleLogout = () => {
    logout()
    setUser(null)
    notify('Cerraste sesión')
  }

  return (
    <>
      <Navbar
        mode={mode}
        user={user}
        onNavigate={navigate}
        onAuth={setAuthMode}
        onLogout={handleLogout}
        onTrips={setTrips}
      />

      <main>
        <Hero onSearch={setSearch} mode={mode} setMode={setMode} initial={search} />
        {search && (
          <Results
            search={search}
            onChangeSearch={setSearch}
            onSelect={(item) => setSelection({ item, search })}
          />
        )}
        <Destinations onPick={pickDestination} />
        <Features />
        <Departures />
        <Faq />
        <Newsletter />
      </main>

      <Footer onNavigate={navigate} />

      {selection && <BookingModal selection={selection} user={user} onClose={() => setSelection(null)} />}
      {authMode && <AuthModal initialMode={authMode} onClose={() => setAuthMode(null)} onAuth={handleAuth} />}
      {trips && (
        <TripsPanel
          initialTab={trips}
          user={user}
          onClose={() => setTrips(null)}
          onBook={(entry) => {
            setTrips(null)
            setSelection({ item: entry.item, search: entry.search })
          }}
          onSearch={(s) => {
            setTrips(null)
            setMode(s.mode)
            setSearch(s)
          }}
          onLogin={() => {
            setTrips(null)
            setAuthMode('login')
          }}
          onExplore={() => {
            setTrips(null)
            navigate('Vuelos')
          }}
        />
      )}
      <Toast message={toast} />
    </>
  )
}