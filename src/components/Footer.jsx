import './Footer.css'

const LINKS = ['Inicio', 'Vuelos', 'Alquileres', 'Salidas', 'Preguntas']

export default function Footer({ onNavigate }) {
  return (
    <footer className="footer">
      <div className="footer__in">
        <div className="footer__brand">
          <strong className="footer__logo">Rumbo</strong>
          <p>
            Vuelos y alquileres en un solo lugar. Es un proyecto de portafolio con datos de ejemplo:
            no se vende ni se cobra nada.
          </p>
        </div>

        <nav aria-label="Pie de página">
          <ul>
            {LINKS.map((link) => (
              <li key={link}>
                <button onClick={() => onNavigate(link)}>{link}</button>
              </li>
            ))}
          </ul>
        </nav>

        <button className="footer__top" onClick={() => onNavigate('Inicio')}>
          Volver arriba
        </button>
      </div>

      <p className="footer__legal">Hecho con React y Vite por Danilo Lobato</p>
    </footer>
  )
}