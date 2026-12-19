import { useState } from 'react'
import { Link } from 'react-router-dom'
import { presetWorkouts } from '../data/presets'
import { estimateSeconds } from '../data/workouts'
import { dayKey, historyStore } from '../data/history'
import WeeklyGoal from '../components/WeeklyGoal'
import ChallengeCarousel from '../components/ChallengeCarousel'
import { categoryInfo, categoryOrder } from '../data/challenges'
import { SessionList } from './History'
import { gymDraftStore, gymPlanStore, planTitle } from '../gym/plan'
import { activeProgress, playerProgressStore } from '../player/progress'
import { findWorkout } from '../data/workouts'
import { BELLY_SESSIONS, bellyStore, kindInfo, sessionKind, weekOf } from '../data/belly'

const minutesOf = (id: string) => {
  const w = presetWorkouts.find((x) => x.id === id)!
  return Math.max(1, Math.round(estimateSeconds(w) / 60))
}
const durationFilters = [10, 15, 20, 30]
const base = import.meta.env.BASE_URL

export default function Home() {
  const sessions = historyStore.use()
  const gymPlan = gymPlanStore.use()
  const gymDraft = gymDraftStore.use()
  const progress = activeProgress(playerProgressStore.use())
  const inProgress = progress ? findWorkout(progress.workoutId) : undefined
  const belly = bellyStore.use()
  const [now] = useState(() => new Date())
  const [maxMin, setMaxMin] = useState<number | null>(null)

  // Suggerimento del giorno: ruota tra le schede pronte.
  const featured = presetWorkouts[Math.floor(now.getTime() / 86_400_000) % presetWorkouts.length]
  const todayKey = dayKey(now)
  const doneToday = new Set(sessions.filter((s) => dayKey(new Date(s.finishedAt)) === todayKey).map((s) => s.workoutId))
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

      {inProgress && (
        <div className="card resume-card">
          <Link to={`/player/${inProgress.id}`} className="resume-card__main">
            <strong className="upper">Allenamento in corso</strong>
            <span className="muted">{inProgress.name} · tocca per riprendere</span>
          </Link>
          <button className="resume-card__x" onClick={() => playerProgressStore.set(null)} aria-label="Lascia perdere l'allenamento in corso">✕</button>
        </div>
      )}
      {gymDraft && gymPlan && gymDraft.planId === gymPlan.id && (
        <Link to="/palestra/seduta" className="card gym-resume">
          <strong className="upper">Seduta in palestra in corso</strong>
          <span className="muted">{gymPlan.days[gymDraft.dayIndex]?.name} · tocca per riprendere</span>
        </Link>
      )}

      <WeeklyGoal now={now} />

      <div className="section-row">
        <h2 className="section-title">Sfide</h2>
        <Link to="/sfide" className="see-all">Vedi tutte ›</Link>
      </div>
      <div className="chips">
        {categoryOrder.map((k) => (
          <Link key={k} to={`/sfide?cat=${k}`} className="chip">{categoryInfo[k].icon} {categoryInfo[k].label}</Link>
        ))}
      </div>
      <ChallengeCarousel />

      <h2 className="section-title">Allenamento di oggi</h2>
      <div className="card featured">
        <img className="featured__art" src={`${base}icons/hero.jpg`} alt="" />
        <span className="pill pill--accent">In evidenza</span>
        <h3 className="featured__title">{featured.name}</h3>
        <span className="pill">{minutesOf(featured.id)} min · {featured.steps.length} esercizi</span>
        {doneToday.has(featured.id) && <span className="pill pill--success">✓ Completato oggi</span>}
        <Link to={`/player/${featured.id}`} className="button">Inizia allenamento</Link>
      </div>

      <Link to="/pancia" className="row focus-row">
        <span className="focus-row__badge" aria-hidden="true">🎯</span>
        <span className="row__body">
          <strong className="upper">Pancia piatta</strong>
          <span className="muted small">
            {belly.done === 0 ? 'Programma di 8 settimane: brucia, rinforza, cammina'
              : belly.done >= BELLY_SESSIONS ? 'Programma completato 🏆'
              : `Settimana ${weekOf(belly.done + 1)} · prossimo: ${kindInfo[sessionKind(belly.done + 1).kind].label}`}
          </span>
        </span>
        <span className="muted">›</span>
      </Link>

      <Link to="/palestra" className="row focus-row">
        <span className="focus-row__badge" aria-hidden="true">🏋️</span>
        <span className="row__body">
          <strong className="upper">{gymPlan ? 'In palestra' : 'Vai in palestra?'}</strong>
          <span className="muted small">
            {gymPlan ? `${planTitle(gymPlan)} · prossimo: ${gymPlan.days[gymPlan.nextDay]?.name ?? ''}` : 'Crea una scheda che cresce con te'}
          </span>
        </span>
        <span className="muted">›</span>
      </Link>

      <h2 className="section-title">Categorie</h2>
      <div className="chips">
        <button className={`chip ${maxMin == null ? 'chip--on' : ''}`} onClick={() => setMaxMin(null)}>Tutte</button>
        {durationFilters.map((m) => (
          <button key={m} className={`chip ${maxMin === m ? 'chip--on' : ''}`} onClick={() => setMaxMin(m)}>≤ {m} min</button>
        ))}
      </div>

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
