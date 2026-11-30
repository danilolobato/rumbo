import { useEffect, useState } from 'react'
import useInView from '../hooks/useInView'
import { CITIES } from '../data/cities'
import { AIRLINES } from '../data/flights'
import './Features.css'

const ICONS = {
  swap: <path d="M7 4L3 8l4 4M3 8h18M17 20l4-4-4-4M21 16H3" />,
  coin: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M14.5 9a2.5 2.5 0 0 0-2.5-1.5c-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2A2.7 2.7 0 0 1 9.5 15M12 6v1.5M12 16.5V18" />
    </>
  ),
  heart: <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />,
  link: <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1" />,
}

const ITEMS = [
  ['swap', 'Ida y vuelta, todo claro', 'Ves los dos tramos con horarios, escalas y duración antes de elegir.'],
  ['coin', 'Pesos o dólares', 'Cambiás la moneda con un toque y todos los precios se actualizan.'],
  ['heart', 'Guardá lo que te gusta', 'Marcá favoritos y volvé a ellos cuando quieras desde tu panel.'],
  ['link', 'Compartí tu búsqueda', 'Cada búsqueda tiene su propio link para mandárselo a quien viaja con vos.'],
]

function CountUp({ to, run }) {
  const [n, setN] = useState(0)

  useEffect(() => {
    if (!run) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setN(to)
      return
    }
    let raf
    let start
    const tick = (t) => {
      if (start === undefined) start = t
      const p = Math.min((t - start) / 1200, 1)
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [run, to])

  return <>{n}</>
}

export default function Features() {
  const [ref, seen] = useInView(0.4)

  const stats = [
    [CITIES.length, 'ciudades para elegir'],
    [AIRLINES.length, 'aerolíneas de ejemplo'],
    [3, 'pasos para reservar'],
  ]

  return (
    <section className="feat" id="como-funciona">
      <div className="feat__head">
        <h2>Todo lo que necesitás para viajar tranquilo</h2>
        <p>Menos pestañas abiertas y más tiempo para decidir a dónde ir.</p>
      </div>

      <ul className="feat__grid">
        {ITEMS.map(([icon, title, text]) => (
          <li className="fitem" key={title}>
            <span className="fitem__icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {ICONS[icon]}
              </svg>
            </span>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ul>

      <div className="stats" ref={ref}>
        {stats.map(([n, label]) => (
          <div className="stat" key={label}>
            <b><CountUp to={n} run={seen} /></b>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </section>
  )
}