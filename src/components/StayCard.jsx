import Scene from './Scene'
import HeartButton from './HeartButton'
import { usePrefs } from '../context/PrefsContext'
import { plural } from '../utils/format'

const sceneFor = (s) =>
  s.zone === 'Zona costera' ? 'beach' : s.type === 'Cabaña' ? 'mountain' : s.type === 'Casa' ? 'house' : 'city'

export default function StayCard({ stay: s, index, fav, onFav, onSelect }) {
  const { fmt } = usePrefs()

  return (
    <li className="rcard rcard--stay" style={{ '--i': Math.min(index, 8) }}>
      <div className="stay__photo" style={{ background: s.tone }}>
        <Scene kind={sceneFor(s)} tone={s.tone} />
        <span className="stay__rating">★ {s.rating.toFixed(1)}</span>
      </div>

      <div className="stay__body">
        <h3>{s.title}</h3>
        <p>{s.zone} · {plural(s.reviews, 'reseña', 'reseñas')}</p>
        <p>Hasta {plural(s.capacity, 'huésped', 'huéspedes')} · {plural(s.beds, 'cama', 'camas')}</p>
      </div>

      <div className="rcard__buy">
        <div className="price-block">
          <b>{fmt(s.price)}</b>
          <small>por noche</small>
          <small>{fmt(s.total)} por {plural(s.nights, 'noche', 'noches')}</small>
        </div>
        <HeartButton on={fav} onClick={onFav} />
        <button className="pick" onClick={() => onSelect?.(s)}>Ver</button>
      </div>
    </li>
  )
}