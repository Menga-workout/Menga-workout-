import { useEffect, useMemo, useRef, useState } from 'react'
import ExerciseVideo from '../components/ExerciseVideo'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { exercises } from '../data/exercises'
import type { Workout } from '../data/types'
import { findWorkout } from '../data/workouts'
import { addSession } from '../data/history'
import { markChallengeDay } from '../data/challenges'
import { markBellySession } from '../data/belly'
import { buildTimeline, formatTime } from '../player/timeline'
import { usePlayer } from '../player/usePlayer'
import { unlockAudio } from '../player/feedback'
import { useWakeLock } from '../player/useWakeLock'
import { activeProgress, playerProgressStore } from '../player/progress'

export default function Player() {
  const { id } = useParams()
  const workout = findWorkout(id)
  if (!workout) return <Navigate to="/schede" replace />
  return <PlayerRun workout={workout} />
}

function PlayerRun({ workout }: { workout: Workout }) {
  const [run, setRun] = useState(0)
  const restart = () => {
    playerProgressStore.set(null)
    setRun((n) => n + 1)
  }
  // key: se cambia scheda o ricominci, il player riparte da zero.
  return <PlayerView key={`${workout.id}-${run}`} workout={workout} onRestart={restart} />
}

function PlayerView({ workout, onRestart }: { workout: Workout; onRestart: () => void }) {
  const navigate = useNavigate()
  const phases = useMemo(() => buildTimeline(workout), [workout])
  // Se avevi lasciato questa scheda a metà, riparti dalla stessa fase (in pausa).
  const [saved] = useState(() => {
    const s = activeProgress(playerProgressStore.get())
    return s && s.workoutId === workout.id
      ? { index: s.index, remaining: s.remaining, startedAt: s.startedAt ? new Date(s.startedAt).getTime() : null }
      : undefined
  })
  const p = usePlayer(phases, (durationSec) => {
    playerProgressStore.set(null)
    addSession({ workoutId: workout.id, workoutName: workout.name, finishedAt: new Date().toISOString(), durationSec })
    markChallengeDay(workout.id)
    markBellySession(workout.id)
  }, saved)

  // Salvo i progressi a ogni cambio di fase, pausa e ogni secondo che passa.
  const snapshotRef = useRef(p.snapshot)
  useEffect(() => { snapshotRef.current = p.snapshot })
  const touched = useRef(saved != null)
  const second = Math.ceil(p.remaining)
  useEffect(() => {
    if (p.finished) return
    if (p.index > 0 || p.running) touched.current = true
    if (!touched.current) return // aperto e richiuso senza iniziare: niente da riprendere
    const snap = snapshotRef.current()
    playerProgressStore.set({
      workoutId: workout.id, index: snap.index, remaining: snap.remaining,
      startedAt: snap.startedAt ? new Date(snap.startedAt).toISOString() : null, savedAt: new Date().toISOString(),
    })
  }, [workout.id, p.index, p.running, p.finished, second])
  useWakeLock(p.running)
  const [showResumed, setShowResumed] = useState(saved != null)
  if (showResumed && (p.running || p.index !== saved?.index)) setShowResumed(false)
  const [showVideo, setShowVideo] = useState(false)
  const openVideo = () => {
    if (p.running) p.toggle() // il timer si mette in pausa mentre guardi il video
    setShowVideo(true)
  }

  // Chiudi: torni alla pagina da cui eri partito (con lo stesso scroll), altrimenti alla Home.
  const close = () => ((window.history.state?.idx ?? 0) > 0 ? navigate(-1) : navigate('/'))

  if (p.finished) {
    return (
      <section className="player player--done">
        <img className="wordmark" src={`${import.meta.env.BASE_URL}icons/wordmark.jpg`} alt="Menga Workout" />
        <div className="player__emoji">🎉</div>
        <h1>Allenamento completato!</h1>
        <p className="muted">{workout.name} · {formatTime(p.elapsedTotal)}</p>
        <p className="muted small">Salvato nello storico.</p>
        <button className="button button--wide" onClick={() => navigate('/')}>Torna alla Home</button>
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

      {showResumed && (
        <div className="player__resumed" role="status">
          <span>Ripreso da dove avevi lasciato</span>
          <button className="pill" onClick={onRestart}>Ricomincia</button>
        </div>
      )}

      <div className="player__main">
        <p className="player__phase">{label}</p>
        {phase.type !== 'work' && <p className="muted">Prossimo</p>}
        <h1 className="player__exercise"><span aria-hidden="true">{ex.icon}</span> {ex.name}</h1>
        <button className="pill pill--video" onClick={openVideo}>▶ Guarda il video</button>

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

      {showVideo && (
        <div className="sheet" role="dialog" aria-label={`Video: ${ex.name}`} onClick={() => setShowVideo(false)}>
          <div className="sheet__body" onClick={(e) => e.stopPropagation()}>
            <div className="card__head">
              <h2>{ex.name}</h2>
              <button className="player__close" onClick={() => setShowVideo(false)} aria-label="Chiudi video">✕</button>
            </div>
            <p className="muted small">{ex.description}</p>
            <ExerciseVideo exercise={ex} autoplay />
            <p className="muted small">Il timer è in pausa: chiudi il video e premi ▶ per riprendere.</p>
          </div>
        </div>
      )}
    </section>
  )
}
