import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import Screen from '../components/Screen'
import ExerciseVideo from '../components/ExerciseVideo'
import { gymExercises } from '../gym/exercises'
import {
  finishDraft, fmtKg, formatSets, gymDraftStore, gymPlanStore, gymSessionsStore, lastLog,
  type ExerciseLog, type GymDraft, type GymSession,
} from '../gym/plan'
import { addSession } from '../data/history'
import { beep, unlockAudio, vibrate } from '../player/feedback'

/** Campo numerico che accetta anche la virgola (tastiera italiana). */
function NumInput({ value, onChange, label, decimal }: { value: number; onChange: (n: number) => void; label: string; decimal?: boolean }) {
  const fmt = (n: number) => (n ? String(n).replace('.', ',') : '')
  const [text, setText] = useState(fmt(value))
  // Se il valore cambia da fuori (es. carico copiato dalla serie sopra), aggiorno il testo.
  const [prev, setPrev] = useState(value)
  if (value !== prev) {
    setPrev(value)
    if ((Number(text.replace(',', '.')) || 0) !== value) setText(fmt(value))
  }
  return (
    <input className="set__input" aria-label={label} inputMode={decimal ? 'decimal' : 'numeric'} value={text} placeholder="0"
      onChange={(e) => {
        const t = e.target.value.replace(/[^\d.,]/g, '')
        setText(t)
        onChange(Math.max(0, Number(t.replace(',', '.')) || 0))
      }} />
  )
}

export default function GymSessionScreen() {
  const draft = gymDraftStore.use()
  const plan = gymPlanStore.use()
  const sessions = gymSessionsStore.use()
  const [done, setDone] = useState<GymSession | null>(null)
  const [rest, setRest] = useState<{ until: number; total: number } | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const [confirmQuit, setConfirmQuit] = useState(false)
  const [videoOf, setVideoOf] = useState<string | null>(null)

  useEffect(() => {
    const t = setInterval(() => {
      const n = Date.now()
      setNow(n)
      if (rest && n >= rest.until) {
        beep('go')
        vibrate([200, 100, 200])
        setRest(null)
      }
    }, 500)
    return () => clearInterval(t)
  }, [rest])
  const restLeft = rest ? Math.max(0, Math.ceil((rest.until - now) / 1000)) : 0

  if (done) return <Summary session={done} />
  if (!draft || !plan || draft.planId !== plan.id) return <Navigate to="/palestra" replace />

  const day = plan.days[draft.dayIndex]
  const update = (fn: (d: GymDraft) => GymDraft) => {
    const cur = gymDraftStore.get()
    if (cur) gymDraftStore.set(fn(structuredClone(cur)))
  }
  const setField = (ei: number, si: number, patch: Partial<ExerciseLog['sets'][number]>) =>
    update((d) => {
      Object.assign(d.exercises[ei].sets[si], patch)
      return d
    })
  // Il carico scritto in una serie si copia nelle serie successive non ancora fatte con lo stesso valore.
  const setKg = (ei: number, si: number, kg: number) =>
    update((d) => {
      const sets = d.exercises[ei].sets
      const old = sets[si].kg
      sets.forEach((s, j) => { if (j === si || (j > si && !s.done && s.kg === old)) s.kg = kg })
      return d
    })
  const toggleSet = (ei: number, si: number) => {
    unlockAudio()
    const s = draft.exercises[ei].sets[si]
    setField(ei, si, { done: !s.done })
    if (!s.done) {
      const total = draft.exercises[ei].restSec
      setRest({ until: Date.now() + total * 1000, total })
    }
  }
  const addSet = (ei: number) => update((d) => {
    const last = d.exercises[ei].sets.at(-1)
    d.exercises[ei].sets.push({ kg: last?.kg ?? 0, reps: last?.reps ?? d.exercises[ei].repMin, done: false })
    return d
  })
  const removeSet = (ei: number) => update((d) => {
    if (d.exercises[ei].sets.length > 1) d.exercises[ei].sets.pop()
    return d
  })

  const doneSets = draft.exercises.reduce((t, e) => t + e.sets.filter((s) => s.done).length, 0)
  const totalSets = draft.exercises.reduce((t, e) => t + e.sets.length, 0)
  const elapsed = Math.max(0, Math.round((now - new Date(draft.startedAt).getTime()) / 1000))

  const finish = () => {
    const s = finishDraft(draft, plan)
    const sec = Math.min(4 * 3600, (new Date(s.finishedAt).getTime() - new Date(s.startedAt).getTime()) / 1000)
    addSession({ workoutId: `gym-${plan.id}`, workoutName: `Palestra · ${s.dayName}`, finishedAt: s.finishedAt, durationSec: sec })
    setRest(null)
    setDone(s)
  }

  return (
    <Screen title={day?.name ?? 'Seduta'} subtitle={`${Math.floor(elapsed / 60)} min · ${doneSets} di ${totalSets} serie`}>
      <div className="player__bar gym-bar"><div style={{ width: `${(doneSets / Math.max(1, totalSets)) * 100}%` }} /></div>

      {draft.exercises.map((ex, ei) => {
        const e = gymExercises[ex.exerciseId]
        const last = lastLog(ex.exerciseId, sessions)
        const bodyweight = e?.step === 0
        return (
          <div key={ex.exerciseId + ei} className="card gym-ex">
            <div className="step__top">
              <span className="step__icon" aria-hidden="true">{e?.icon}</span>
              <div className="row__body">
                <strong className="upper">{e?.name}</strong>
                <span className="muted small">Obiettivo {ex.planned} × {ex.repMin}–{ex.repMax} · recupero {ex.restSec}s</span>
              </div>
              {e && <button className="pill pill--video" onClick={() => setVideoOf(ex.exerciseId)} aria-label={`Guarda il video: ${e.name}`}>▶ Video</button>}
            </div>
            {last && last.sets.length > 0 && <span className="muted small">Ultima volta: {formatSets(last.sets)}</span>}
            <div className="sets">
              <span className="sets__h">Serie</span><span className="sets__h">{bodyweight ? 'Zavorra' : 'Kg'}</span><span className="sets__h">Rip.</span><span />
              {ex.sets.map((s, si) => (
                <div key={si} className={`set ${s.done ? 'set--done' : ''}`}>
                  <span className="set__n">{si + 1}</span>
                  <NumInput label={`Kg serie ${si + 1}`} decimal value={s.kg} onChange={(kg) => setKg(ei, si, kg)} />
                  <NumInput label={`Ripetizioni serie ${si + 1}`} value={s.reps} onChange={(reps) => setField(ei, si, { reps })} />
                  <button className="set__check" onClick={() => toggleSet(ei, si)} aria-pressed={s.done} aria-label={`Serie ${si + 1} fatta`}>✓</button>
                </div>
              ))}
            </div>
            <div className="step__tools">
              <button onClick={() => removeSet(ei)} disabled={ex.sets.length <= 1} aria-label="Togli una serie">−</button>
              <button onClick={() => addSet(ei)} aria-label="Aggiungi una serie">＋</button>
            </div>
          </div>
        )
      })}

      {day?.finisher && <div className="card"><strong className="upper">🔥 Finale</strong><span className="muted">{day.finisher}</span></div>}

      <button className="button" onClick={finish} disabled={doneSets === 0}>Termina e salva</button>
      {confirmQuit ? (
        <div className="card">
          <p>Annullare la seduta? Le serie segnate non verranno salvate.</p>
          <div className="card__actions">
            <button className="button button--danger" onClick={() => gymDraftStore.set(null)}>Annulla seduta</button>
            <button className="button button--ghost" onClick={() => setConfirmQuit(false)}>Continua</button>
          </div>
        </div>
      ) : (
        <button className="button button--ghost" onClick={() => setConfirmQuit(true)}>Annulla seduta</button>
      )}

      {rest && <div className="rest-spacer" aria-hidden="true" />}
      {rest && (
        <div className="rest-bar" role="status">
          <div className="rest-bar__fill" style={{ width: `${(restLeft / rest.total) * 100}%` }} />
          <span>Recupero</span>
          <strong>{Math.floor(restLeft / 60)}:{String(restLeft % 60).padStart(2, '0')}</strong>
          <button onClick={() => setRest({ ...rest, until: rest.until + 30_000, total: rest.total + 30 })}>+30s</button>
          <button onClick={() => setRest(null)}>Salta</button>
        </div>
      )}

      {videoOf && gymExercises[videoOf] && (
        <div className="sheet" role="dialog" aria-label={`Video: ${gymExercises[videoOf].name}`} onClick={() => setVideoOf(null)}>
          <div className="sheet__body" onClick={(ev) => ev.stopPropagation()}>
            <div className="card__head">
              <h2>{gymExercises[videoOf].name}</h2>
              <button className="player__close" onClick={() => setVideoOf(null)} aria-label="Chiudi video">✕</button>
            </div>
            <p className="muted small">{gymExercises[videoOf].tip}</p>
            <ExerciseVideo exercise={gymExercises[videoOf]} gym autoplay />
          </div>
        </div>
      )}
    </Screen>
  )
}

function Summary({ session }: { session: GymSession }) {
  const sets = session.exercises.reduce((t, e) => t + e.sets.filter((x) => x.done).length, 0)
  const tonnage = session.exercises.reduce((t, e) => t + e.sets.filter((x) => x.done).reduce((u, x) => u + x.kg * x.reps, 0), 0)
  return (
    <Screen title="Seduta salvata" subtitle={session.dayName}>
      <div className="card summary">
        <div className="stat2"><span className="stat2__icon">🏋️</span><strong>{session.exercises.length}</strong><span>esercizi</span></div>
        <div className="stat2"><span className="stat2__icon">✅</span><strong>{sets}</strong><span>serie</span></div>
        <div className="stat2"><span className="stat2__icon">⚖️</span><strong>{fmtKg(tonnage)}</strong><span>kg sollevati</span></div>
      </div>
      <h2 className="section-title">Prossima volta</h2>
      <div className="card">
        {session.changes.length === 0
          ? <span className="muted">Stessi carichi e ripetizioni: completa tutte le serie per salire.</span>
          : <ul className="gym-news__list">{session.changes.map((c) => <li key={c}>{c}</li>)}</ul>}
      </div>
      <Link to="/palestra" className="button">Torna alla scheda</Link>
    </Screen>
  )
}
