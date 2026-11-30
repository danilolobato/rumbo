import { useState } from 'react'
import { RATE } from '../context/PrefsContext'
import './Faq.css'

const QA = [
  ['¿Se cobra algo al reservar?', 'No. Rumbo es un proyecto de portafolio: la reserva es simulada y no se procesa ningún pago.'],
  ['¿Los precios y los vuelos son reales?', 'No, son datos de ejemplo. Se generan a partir de tu búsqueda, así que la misma búsqueda siempre muestra los mismos resultados.'],
  ['¿Cómo se calcula el precio de los niños?', 'Los niños de 2 a 11 años pagan un 25% menos que un adulto. Las tasas e impuestos se calculan sobre el total.'],
  ['¿Qué cotización usa el dólar?', `Una cotización fija de ejemplo: 1 USD = ${RATE.toLocaleString('es-AR')} ARS. No se actualiza con el mercado.`],
  ['¿Dónde se guarda mi cuenta?', 'Solo en este navegador. No existe ningún servidor, así que tu cuenta no se ve desde otro dispositivo. No uses una contraseña real.'],
  ['¿Puedo cancelar una reserva?', 'Sí. Entrá a Mis viajes desde el menú de tu cuenta y tocá Cancelar reserva.'],
]

export default function Faq() {
  const [open, setOpen] = useState(0)

  return (
    <section className="faq" id="preguntas">
      <h2>Preguntas frecuentes</h2>

      <ul>
        {QA.map(([q, a], i) => (
          <li key={q} className={`faq__item ${open === i ? 'faq__item--open' : ''}`}>
            <h3>
              <button
                id={`faq-q-${i}`}
                aria-expanded={open === i}
                aria-controls={`faq-a-${i}`}
                onClick={() => setOpen(open === i ? -1 : i)}
              >
                {q}
                <span className="faq__icon" aria-hidden="true" />
              </button>
            </h3>
            <div className="faq__a" id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`}>
              <div>
                <p>{a}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}