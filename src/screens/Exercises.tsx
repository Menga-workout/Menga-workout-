import { useState } from 'react'
import Screen from '../components/Screen'
import ExerciseVideo from '../components/ExerciseVideo'
import { exerciseVideos } from '../data/videos'
import { exerciseList, levelLabels, muscleLabels } from '../data/exercises'
import type { Muscle } from '../data/types'

const filters: (Muscle | 'tutti')[] = ['tutti', 'gambe', 'glutei', 'petto', 'spalle', 'braccia', 'schiena', 'core', 'cardio']

export default function Exercises() {
  const [filter, setFilter] = useState<Muscle | 'tutti'>('tutti')
  const [open, setOpen] = useState<string | null>(null)
  const shown = filter === 'tutti' ? exerciseList : exerciseList.filter((e) => e.muscles.includes(filter))

  return (
    <Screen title="Esercizi" subtitle={`${exerciseList.length} esercizi a corpo libero`}>
      <div className="chips" role="tablist">
        {filters.map((f) => (
          <button key={f} className={`chip ${filter === f ? 'chip--on' : ''}`} onClick={() => setFilter(f)}>
            {f === 'tutti' ? 'Tutti' : muscleLabels[f]}
          </button>
        ))}
      </div>
      <ul className="list">
        {shown.map((e) => (
          <li key={e.id}>
            <button className="row" onClick={() => setOpen(open === e.id ? null : e.id)} aria-expanded={open === e.id}>
              <span className="row__icon" aria-hidden="true">{e.icon}</span>
              <span className="row__body">
                <strong>{e.name}</strong>
                <span className="muted small">{e.muscles.map((m) => muscleLabels[m]).join(' · ')}</span>
              </span>
              <span className="row__meta">
                {exerciseVideos[e.id] && <span className="video-tag" aria-label="Con video">▶</span>}
                <span className={`badge badge--${e.level}`}>{levelLabels[e.level]}</span>
              </span>
            </button>
            {open === e.id && (
              <div className="row__detail">
                <p>{e.description}</p>
                <ExerciseVideo exercise={e} />
              </div>
            )}
          </li>
        ))}
      </ul>
    </Screen>
  )
}
