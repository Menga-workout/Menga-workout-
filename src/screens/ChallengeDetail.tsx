import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import Screen from '../components/Screen'
import { categoryInfo, challengeById, challengeProgress, challengeWorkout, isRestDay, nextDay } from '../data/challenges'
import { exercises, levelLabels } from '../data/exercises'
import { estimateSeconds } from '../data/workouts'

export default function ChallengeDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const progress = challengeProgress.use()
  const c = challengeById(id)
  if (!c) return <Navigate to="/" replace />

  const done = progress[c.id] ?? 0
  const finished = done >= c.days
  const next = nextDay(c, done)
  const today = challengeWorkout(c, next)

  return (
    <Screen title={c.title} subtitle={c.description}>
      <div className="card">
        <div className="card__head">
          <strong className="upper">{categoryInfo[c.category].icon} {categoryInfo[c.category].label} · {c.days} giorni</strong>
          <span className={`badge badge--${c.level}`}>{levelLabels[c.level]}</span>
        </div>
        <ul className="benefits">{c.benefits.map((b) => <li key={b}>{b}</li>)}</ul>
      </div>
      <div className="card">
        <div className="card__head">
          <strong className="streak__title">Avanzamento</strong>
          <span className="muted">{done}/{c.days} giorni</span>
        </div>
        <div className="challenge__bar challenge__bar--dark"><div style={{ width: `${(done / c.days) * 100}%` }} /></div>
        <div className="days-grid">
          {Array.from({ length: c.days }, (_, i) => {
            const day = i + 1
            const state = day <= done ? 'done' : day === next && !finished ? 'next' : 'locked'
            return (
              <span key={day} className={`dayc dayc--${state} ${isRestDay(day) ? 'dayc--rest' : ''}`}
                title={isRestDay(day) ? 'Riposo' : `Giorno ${day}`}>
                {state === 'done' ? '✓' : isRestDay(day) ? '☕' : day}
              </span>
            )
          })}
        </div>
      </div>

      {finished ? (
        <div className="card">
          <h2>Sfida completata! 🏆</h2>
          <button className="button button--ghost" onClick={() => challengeProgress.set({ ...progress, [c.id]: 0 })}>Ricomincia la sfida</button>
        </div>
      ) : (
        <div className="card">
          <h2>Giorno {next}</h2>
          <p className="muted">{today.steps.length} esercizi · {today.rounds} giri · ~{Math.round(estimateSeconds(today) / 60)} min</p>
          <ul className="day-steps">
            {today.steps.map((st, i) => {
              const ex = exercises[st.exerciseId]
              return (
                <li key={i}>
                  <span className="day-steps__icon" aria-hidden="true">{ex?.icon}</span>
                  <span className="day-steps__name">{ex?.name ?? st.exerciseId}</span>
                  <span className="muted">{st.kind === 'time' ? `${st.seconds}s` : `×${st.reps}`}</span>
                </li>
              )
            })}
          </ul>
          <Link to={`/player/${today.id}`} className="button">Inizia il giorno {next}</Link>
        </div>
      )}
      <button className="button button--ghost" onClick={() => navigate(-1)}>Indietro</button>
    </Screen>
  )
}
