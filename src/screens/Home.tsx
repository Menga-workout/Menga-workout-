import { Link } from 'react-router-dom'
import Screen, { Placeholder } from '../components/Screen'
import { presetWorkouts } from '../data/presets'
import { estimateSeconds } from '../data/workouts'
import { historyStore } from '../data/history'
import { SessionList } from './History'

// Suggerimento del giorno: ruota tra le schede pronte.
function workoutOfTheDay() {
  const day = Math.floor(Date.now() / 86_400_000)
  return presetWorkouts[day % presetWorkouts.length]
}

export default function Home() {
  const w = workoutOfTheDay()
  const hasHistory = historyStore.use().length > 0
  return (
    <Screen title="Menga Workout" subtitle="Ciao! 👋 Pronto per allenarti a casa?">
      <div className="card">
        <h2>Allenamento di oggi</h2>
        <p className="muted">{w.name} · ~{Math.round(estimateSeconds(w) / 60)} min</p>
        <Link to={`/player/${w.id}`} className="button">Inizia</Link>
      </div>
      <Link to="/schede" className="button button--ghost">Scegli un'altra scheda</Link>
      <h2 className="section-title">Ultimi allenamenti</h2>
      {hasHistory ? <SessionList limit={3} /> : <Placeholder>Qui vedrai gli ultimi allenamenti completati.</Placeholder>}
    </Screen>
  )
}
