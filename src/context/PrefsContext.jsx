import { createContext, useCallback, useContext, useEffect, useMemo } from 'react'
import useStored from '../hooks/useStored'

export const RATE = 1200 // cotización de ejemplo: 1 USD = 1.200 ARS

const Ctx = createContext(null)

export const usePrefs = () => useContext(Ctx)

const systemTheme = () =>
  window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'

export function PrefsProvider({ children }) {
  const [currency, setCurrency] = useStored('rumbo:currency', 'USD')
  const [theme, setTheme] = useStored('rumbo:theme', systemTheme())
  const [favorites, setFavorites] = useStored('rumbo:favorites', [])
  const [bookings, setBookings] = useStored('rumbo:bookings', [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const fmt = useCallback(
    (usd) =>
      currency === 'ARS'
        ? `$ ${(Math.round((usd * RATE) / 100) * 100).toLocaleString('es-AR')}`
        : `US$ ${Math.round(usd).toLocaleString('es-AR')}`,
    [currency]
  )

  const isFav = useCallback((key) => favorites.some((f) => f.key === key), [favorites])

  const toggleFav = useCallback(
    (entry) =>
      setFavorites((list) =>
        list.some((f) => f.key === entry.key)
          ? list.filter((f) => f.key !== entry.key)
          : [entry, ...list]
      ),
    [setFavorites]
  )

  const addBooking = useCallback((b) => setBookings((list) => [b, ...list]), [setBookings])
  const removeBooking = useCallback(
    (code) => setBookings((list) => list.filter((b) => b.code !== code)),
    [setBookings]
  )

  const value = useMemo(
    () => ({
      currency, setCurrency, theme, setTheme, fmt,
      favorites, isFav, toggleFav,
      bookings, addBooking, removeBooking,
    }),
    [currency, setCurrency, theme, setTheme, fmt, favorites, isFav, toggleFav, bookings, addBooking, removeBooking]
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}