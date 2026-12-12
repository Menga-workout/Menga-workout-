import { useState } from 'react'
import { Link } from 'react-router-dom'
import { presetWorkouts } from '../data/presets'
import { estimateSeconds } from '../data/workouts'
import { dayKey, historyStore, startOfWeek } from '../data/history'
import { SessionList } from './History'

const minutesOf = (id: string) => {
  const w = presetWorkouts.find((x) => x.id === id)!
  return Math.max(1, Math.round(estimateSeconds(w) / 60))
}
const durationFilters = [10, 15, 20, 30]
const base = import.meta.env.BASE_URL

export default function Home() {
  const sessions = historyStore.use()
  const [now] = useState(() => new Date())
  const [maxMin, setMaxMin] = useState<number | null>(null)

  // Suggerimento del giorno: ruota tra le schede pronte.
  const featured = presetWorkouts[Math.floor(now.getTime() / 86_400_000) % presetWorkouts.length]
  const doneDays = new Set(sessions.map((s) => dayKey(new Date(s.finishedAt))))
  const todayKey = dayKey(now)
  const doneToday = new Set(sessions.filter((s) => dayKey(new Date(s.finishedAt)) === todayKey).map((s) => s.workoutId))

  // Ultimi 7 giorni, da 6 giorni fa a oggi.
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i))
    return { key: dayKey(d), label: 'DLMMGVS'[d.getDay()] }
  })
  const weekStart = startOfWeek(now).getTime()
  const week = sessions.filter((s) => new Date(s.finishedAt).getTime() >= weekStart)
  const weekMin = Math.round(week.reduce((t, s) => t + s.durationSec, 0) / 60)
  const activeDays = last7.filter((d) => doneDays.has(d.key)).length

  const categories = presetWorkouts.filter((w) => maxMin == null || minutesOf(w.id) <= maxMin)

  return (
    <section className="screen">
      <header className="home-top">
        <div className="brand">
          <img className="brand__logo" src={`${base}icons/logo-m.png`} alt="" />
          <div>
            <h1 className="brand__name">Menga Workout</h1>
            <p className="brand__sub">Ciao, allenati a casa</p>
          </div>
        </div>
      </header>

      <div className="card streak">
        <div>
          <p className="streak__title">{activeDays}/7 giorni attivi</p>
          <div className="streak__dots">
            {last7.map((d) => (
              <span key={d.key} className={`dot ${doneDays.has(d.key) ? 'dot--done' : ''} ${d.key === todayKey ? 'dot--today' : ''}`}
                title={d.key}>
                {doneDays.has(d.key) ? '✓' : d.label}
              </span>
            ))}
          </div>
        </div>
        <div className="kpis">
          <div className="kpi"><strong>{weekMin}</strong><span>min</span></div>
          <div className="kpi"><strong>{week.length}</strong><span>allen.</span></div>
        </div>
      </div>

      <div className="chips">
        <button className={`chip ${maxMin == null ? 'chip--on' : ''}`} onClick={() => setMaxMin(null)}>Tutte</button>
        {durationFilters.map((m) => (
          <button key={m} className={`chip ${maxMin === m ? 'chip--on' : ''}`} onClick={() => setMaxMin(m)}>≤ {m} min</button>
        ))}
      </div>

      <h2 className="section-title">Allenamento di oggi</h2>
      <div className="card featured">
        <img className="featured__art" src={`${base}icons/hero.jpg`} alt="" />
        <span className="pill pill--accent">In evidenza</span>
        <h3 className="featured__title">{featured.name}</h3>
        <span className="pill">{minutesOf(featured.id)} min · {featured.steps.length} esercizi</span>
        {doneToday.has(featured.id) && <span className="pill pill--success">✓ Completato oggi</span>}
        <Link to={`/player/${featured.id}`} className="button">Inizia allenamento</Link>
      </div>

      <h2 className="section-title">Categorie</h2>
      <div className="cat-grid">
        {categories.map((w) => (
          <Link key={w.id} to={`/player/${w.id}`} className="cat">
            <strong>{w.name}</strong>
            <span>{minutesOf(w.id)} min · corpo libero</span>
            {doneToday.has(w.id) && <span className="cat__check">✓</span>}
          </Link>
        ))}
      </div>
      {categories.length === 0 && <p className="muted">Nessuna scheda pronta così breve: creane una in Schede.</p>}

      {sessions.length > 0 && (
        <>
          <h2 className="section-title">Ultimi allenamenti</h2>
          <SessionList limit={3} />
        </>
      )}
    </section>
  )
}
