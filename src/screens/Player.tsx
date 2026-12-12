import { useMemo } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { exercises } from '../data/exercises'
import type { Workout } from '../data/types'
import { findWorkout } from '../data/workouts'
import { addSession } from '../data/history'
import { markChallengeDay } from '../data/challenges'
import { buildTimeline, formatTime } from '../player/timeline'
import { usePlayer } from '../player/usePlayer'
import { unlockAudio } from '../player/feedback'
import { useWakeLock } from '../player/useWakeLock'

export default function Player() {
  const { id } = useParams()
  const workout = findWorkout(id)
  if (!workout) return <Navigate to="/schede" replace />
  // key: se cambia scheda, il player riparte da zero.
  return <PlayerView key={workout.id} workout={workout} />
}

function PlayerView({ workout }: { workout: Workout }) {
  const navigate = useNavigate()
  const phases = useMemo(() => buildTimeline(workout), [workout])
  const p = usePlayer(phases, (durationSec) => {
    addSession({ workoutId: workout.id, workoutName: workout.name, finishedAt: new Date().toISOString(), durationSec })
    markChallengeDay(workout.id)
  })
  useWakeLock(p.running)

  const close = () => navigate('/')

  if (p.finished) {
    return (
      <section className="player player--done">
        <img className="wordmark" src={`${import.meta.env.BASE_URL}icons/wordmark.jpg`} alt="Menga Workout" />
        <div className="player__emoji">🎉</div>
        <h1>Allenamento completato!</h1>
        <p className="muted">{workout.name} · {formatTime(p.elapsedTotal)}</p>
        <p className="muted small">Salvato nello storico.</p>
        <button className="button button--wide" onClick={close}>Torna alla Home</button>
      </section>
    )
  }

  const phase = p.phase
  if (!phase) return null

  const label = phase.type === 'prepare' ? 'Preparati' : phase.type === 'rest' ? (phase.roundRest ? 'Recupero tra i giri' : 'Recupero') : 'Lavoro'
  const exerciseId = phase.type === 'work' ? phase.exerciseId : phase.nextExerciseId
  const ex = exercises[exerciseId]
  const timed = phase.seconds != null
  const progress = timed ? 1 - p.remaining / phase.seconds! : 0
  const round = phase.type === 'work' ? phase.round : null

  return (
    <section className={`player player--${phase.type}`}>
      <header className="player__top">
        <span className="muted">{workout.name}{round ? ` · giro ${round}/${workout.rounds}` : ''}</span>
        <button className="player__close" onClick={close} aria-label="Chiudi">✕</button>
      </header>
      <div className="player__bar"><div style={{ width: `${((p.index + 1) / p.total) * 100}%` }} /></div>

      <div className="player__main">
        <p className="player__phase">{label}</p>
        {phase.type !== 'work' && <p className="muted">Prossimo</p>}
        <h1 className="player__exercise"><span aria-hidden="true">{ex.icon}</span> {ex.name}</h1>

        {timed ? (
          <div className="player__ring" style={{ ['--p' as string]: progress }}>
            <span className="player__timer">{formatTime(p.remaining)}</span>
          </div>
        ) : (
          <div className="player__reps">
            <span className="player__timer">×{phase.type === 'work' ? phase.reps : ''}</span>
            <span className="muted">ripetizioni</span>
          </div>
        )}
      </div>

      <footer className="player__controls">
        <button className="ctrl" onClick={p.prev} disabled={p.index === 0} aria-label="Indietro">⏮</button>
        {timed ? (
          <button className="ctrl ctrl--main" onClick={() => { unlockAudio(); p.toggle() }} aria-label={p.running ? 'Pausa' : 'Avvia'}>
            {p.running ? '⏸' : '▶'}
          </button>
        ) : (
          <button className="ctrl ctrl--main ctrl--text" onClick={() => { unlockAudio(); if (!p.running) p.toggle(); p.next() }}>Fatto</button>
        )}
        <button className="ctrl" onClick={() => { unlockAudio(); p.next() }} aria-label="Salta">⏭</button>
      </footer>
    </section>
  )
}
