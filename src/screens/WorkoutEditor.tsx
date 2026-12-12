import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Screen from '../components/Screen'
import { exerciseList, exercises } from '../data/exercises'
import type { Workout, WorkoutStep } from '../data/types'
import { findWorkout, newId, useCustomWorkouts } from '../data/workouts'

const empty = (): Workout => ({
  id: newId(), name: '', custom: true, rounds: 3, restBetweenSteps: 15, restBetweenRounds: 60,
  steps: [{ exerciseId: 'squat', kind: 'reps', reps: 12 }],
})

function NumberField({ label, value, onChange, min = 0, max = 999, suffix }: {
  label: string; value: number; onChange: (n: number) => void; min?: number; max?: number; suffix?: string
}) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      <span className="field__input">
        <input type="number" inputMode="numeric" min={min} max={max} value={value}
          onChange={(e) => onChange(Math.min(max, Math.max(min, Number(e.target.value) || 0)))} />
        {suffix && <span className="muted small">{suffix}</span>}
      </span>
    </label>
  )
}

export default function WorkoutEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { save } = useCustomWorkouts()
  const existing = id ? findWorkout(id) : undefined
  const [w, setW] = useState<Workout>(() => (existing?.custom ? structuredClone(existing) : empty()))

  const set = (patch: Partial<Workout>) => setW((cur) => ({ ...cur, ...patch }))
  const setStep = (i: number, step: WorkoutStep) => set({ steps: w.steps.map((s, j) => (j === i ? step : s)) })
  const move = (i: number, d: -1 | 1) => {
    const steps = [...w.steps]
    ;[steps[i], steps[i + d]] = [steps[i + d], steps[i]]
    set({ steps })
  }

  const valid = w.name.trim() !== '' && w.steps.length > 0
  const submit = () => {
    if (!valid) return
    save({ ...w, name: w.name.trim(), custom: true })
    navigate('/schede')
  }

  return (
    <Screen title={existing?.custom ? 'Modifica scheda' : 'Nuova scheda'}>
      <label className="field">
        <span className="field__label">Nome</span>
        <input className="text" value={w.name} placeholder="Es. Mattina veloce" onChange={(e) => set({ name: e.target.value })} />
      </label>
      <div className="grid3">
        <NumberField label="Giri" value={w.rounds} min={1} max={20} onChange={(rounds) => set({ rounds })} />
        <NumberField label="Recupero" value={w.restBetweenSteps} max={300} suffix="s" onChange={(restBetweenSteps) => set({ restBetweenSteps })} />
        <NumberField label="Tra i giri" value={w.restBetweenRounds} max={600} suffix="s" onChange={(restBetweenRounds) => set({ restBetweenRounds })} />
      </div>

      <h2 className="section-title">Esercizi</h2>
      {w.steps.map((s, i) => (
        <div key={i} className="card step">
          <div className="step__top">
            <span className="step__icon" aria-hidden="true">{exercises[s.exerciseId]?.icon}</span>
            <select className="text" value={s.exerciseId} onChange={(e) => setStep(i, { ...s, exerciseId: e.target.value })}>
              {exerciseList.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
          <div className="step__bottom">
            <div className="segmented">
              <button className={s.kind === 'time' ? 'on' : ''} onClick={() => setStep(i, { exerciseId: s.exerciseId, kind: 'time', seconds: 30 })}>Tempo</button>
              <button className={s.kind === 'reps' ? 'on' : ''} onClick={() => setStep(i, { exerciseId: s.exerciseId, kind: 'reps', reps: 12 })}>Ripetizioni</button>
            </div>
            {s.kind === 'time' ? (
              <NumberField label="" value={s.seconds} min={5} max={600} suffix="s" onChange={(seconds) => setStep(i, { ...s, seconds })} />
            ) : (
              <NumberField label="" value={s.reps} min={1} max={200} suffix="rip." onChange={(reps) => setStep(i, { ...s, reps })} />
            )}
          </div>
          <div className="step__tools">
            <button onClick={() => move(i, -1)} disabled={i === 0} aria-label="Sposta su">↑</button>
            <button onClick={() => move(i, 1)} disabled={i === w.steps.length - 1} aria-label="Sposta giù">↓</button>
            <button onClick={() => set({ steps: w.steps.filter((_, j) => j !== i) })} aria-label="Rimuovi">🗑</button>
          </div>
        </div>
      ))}
      <button className="button button--ghost" onClick={() => set({ steps: [...w.steps, { exerciseId: 'plank', kind: 'time', seconds: 30 }] })}>
        ＋ Aggiungi esercizio
      </button>

      <div className="card__actions">
        <button className="button" disabled={!valid} onClick={submit}>Salva</button>
        <button className="button button--ghost" onClick={() => navigate(-1)}>Annulla</button>
      </div>
    </Screen>
  )
}
