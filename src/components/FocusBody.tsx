import { useState } from 'react'
import { Link } from 'react-router-dom'
import { levelLabels, muscleLabels } from '../data/exercises'
import { focusMuscles, focusWorkout, levels } from '../data/focus'
import { estimateSeconds } from '../data/workouts'
import type { Muscle } from '../data/types'

export default function FocusBody() {
  const [muscle, setMuscle] = useState<Muscle>('core')
  return (
    <>
      <h2 className="section-title">Focus corpo</h2>
      <div className="chips">
        {focusMuscles.map((m) => (
          <button key={m} className={`chip ${muscle === m ? 'chip--on' : ''}`} onClick={() => setMuscle(m)}>{muscleLabels[m]}</button>
        ))}
      </div>
      <ul className="list">
        {levels.map((lvl, i) => {
          const w = focusWorkout(muscle, lvl)
          return (
            <li key={lvl}>
              <Link to={`/player/${w.id}`} className="row focus-row">
                <span className="focus-row__badge" aria-hidden="true">{muscleLabels[muscle].slice(0, 2)}</span>
                <span className="row__body">
                  <strong className="upper">{muscleLabels[muscle]} {levelLabels[lvl].toLowerCase()}</strong>
                  <span className="muted small">{Math.round(estimateSeconds(w) / 60)} min · {w.steps.length} esercizi</span>
                  <span className="bolts" aria-label={`Intensità ${i + 1} su 3`}>
                    {[0, 1, 2].map((b) => <span key={b} className={b <= i ? 'on' : ''}>⚡</span>)}
                  </span>
                </span>
                <span className="muted">›</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </>
  )
}
