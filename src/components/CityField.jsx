import { useEffect, useId, useRef, useState } from 'react'
import { CITIES } from '../data/cities'

const normalize = (s) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export default function CityField({ label, value, onChange, placeholder, error, children }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState(value)
  const [highlight, setHighlight] = useState(0)
  const wrapRef = useRef(null)
  const id = useId()

  useEffect(() => setQuery(value), [value])

  // Cierra la lista al hacer clic afuera y descarta lo escrito a medias
  useEffect(() => {
    const onDown = (e) => {
      if (!wrapRef.current?.contains(e.target)) {
        setOpen(false)
        setQuery(value)
      }
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [value])

  const term = query === value ? '' : normalize(query)
  const results = CITIES.filter((c) =>
    normalize(`${c.name} ${c.code}`).includes(term)
  ).slice(0, 6)

  const choose = (city) => {
    onChange(city.name)
    setQuery(city.name)
    setOpen(false)
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setOpen(true)
      setHighlight((h) => Math.min(h + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlight((h) => Math.max(h - 1, 0))
    } else if (e.key === 'Enter' && open && results[highlight]) {
      e.preventDefault()
      choose(results[highlight])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div className="field-wrap" ref={wrapRef}>
      <div className={`field ${error ? 'field--error' : ''}`}>
        <label className="field__label" htmlFor={id}>{label}</label>
        <input
          id={id}
          className="field__input"
          value={query}
          placeholder={placeholder}
          autoComplete="off"
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          onFocus={(e) => {
            setOpen(true)
            e.target.select()
          }}
          onChange={(e) => {
            setQuery(e.target.value)
            setOpen(true)
            setHighlight(0)
          }}
          onKeyDown={onKeyDown}
        />
        {error && <span className="field__error">{error}</span>}
      </div>

      {open && results.length > 0 && (
        <ul className="options" id={`${id}-list`} role="listbox">
          {results.map((c, i) => (
            <li key={c.code} role="option" aria-selected={i === highlight}>
              <button
                type="button"
                className={`option ${i === highlight ? 'option--hi' : ''}`}
                onMouseEnter={() => setHighlight(i)}
                onClick={() => choose(c)}
              >
                <span>
                  {c.name} <small>{c.country}</small>
                </span>
                <span className="option__code">{c.code}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {children}
    </div>
  )
}