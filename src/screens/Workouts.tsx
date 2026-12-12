import { useState } from 'react'
import { Link } from 'react-router-dom'
import Screen, { Placeholder } from '../components/Screen'
import WorkoutCard from '../components/WorkoutCard'
import FocusBody from '../components/FocusBody'
import { presetWorkouts } from '../data/presets'
import { useCustomWorkouts } from '../data/workouts'

export default function Workouts() {
  const { list, remove } = useCustomWorkouts()
  const [confirm, setConfirm] = useState<string | null>(null)

  return (
    <Screen title="Schede" subtitle="Schede pronte e create da te">
      <FocusBody />

      <h2 className="section-title">Allenamento personalizzato</h2>
      <Link to="/schede/nuova" className="button">＋ Crea una scheda</Link>

      {list.length === 0 && <Placeholder>Non hai ancora creato schede.</Placeholder>}
      {list.map((w) =>
        confirm === w.id ? (
          <div key={w.id} className="card">
            <p>Eliminare “{w.name}”?</p>
            <div className="card__actions">
              <button className="button button--danger" onClick={() => { remove(w.id); setConfirm(null) }}>Elimina</button>
              <button className="button button--ghost" onClick={() => setConfirm(null)}>Annulla</button>
            </div>
          </div>
        ) : (
          <WorkoutCard key={w.id} w={w} onDelete={() => setConfirm(w.id)} />
        ),
      )}

      <h2 className="section-title">Schede pronte</h2>
      {presetWorkouts.map((w) => <WorkoutCard key={w.id} w={w} />)}
    </Screen>
  )
}
