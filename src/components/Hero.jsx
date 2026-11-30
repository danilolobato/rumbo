import SearchCard from './SearchCard'
import RouteArt from './RouteArt'
import './Hero.css'

const CHIPS = ['Ida y vuelta', 'Precios en pesos o dólares', 'Reservá en 3 pasos']

export default function Hero({ onSearch, mode, setMode, initial }) {
  return (
    <section className="hero">
      <div className="hero__top">
        <div className="hero__copy">
          <h1 className="hero__title">Tu próximo viaje empieza acá</h1>
          <p className="hero__lead">
            Vuelos y alquileres en un solo lugar, sin vueltas. Elegí destino, fechas y listo.
          </p>
          <ul className="hero__chips">
            {CHIPS.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
        <RouteArt />
      </div>

      <SearchCard onSearch={onSearch} mode={mode} setMode={setMode} initial={initial} />
    </section>
  )
}