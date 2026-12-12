import { Link } from 'react-router-dom'
import type { Workout } from '../data/types'
import { estimateSeconds } from '../data/workouts'

export default function WorkoutCard({ w, onDelete }: { w: Workout; onDelete?: () => void }) {
  const minutes = Math.max(1, Math.round(estimateSeconds(w) / 60))
  return (
    <div className="card">
      <div className="card__head">
        <h2>{w.name}</h2>
        <span className="muted small">~{minutes} min</span>
      </div>
      {w.description && <p className="muted">{w.description}</p>}
      <p className="muted small">{w.steps.length} esercizi · {w.rounds} {w.rounds === 1 ? 'giro' : 'giri'}</p>
      <div className="card__actions">
        <Link to={`/player/${w.id}`} className="button">Inizia</Link>
        {w.custom && <Link to={`/schede/${w.id}`} className="button button--ghost">Modifica</Link>}
        {w.custom && onDelete && (
          <button className="button button--ghost" onClick={onDelete}>Elimina</button>
        )}
      </div>
    </div>
  )
}
