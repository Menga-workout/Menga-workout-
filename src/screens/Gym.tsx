import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Screen, { Placeholder } from '../components/Screen'
import { gymExercises, gymMuscleLabels } from '../gym/exercises'
import {
  areaIcons, areaLabels, CYCLE_WEEKS, createPlan, fmtKg, formatSets, goalHints, goalIcons, goalLabels,
  gymDraftStore, gymLevelLabels, gymPlanStore, gymProgressStore, gymSessionsStore, loggedVolume, nextCycle,
  planTitle, planVolume, sessionsPerCycle, startDraft, swapItem, targetMuscles,
  type Area, type Goal, type GymLevel, type GymPlan,
} from '../gym/plan'
import { formatDuration, formatWhen } from '../data/history'

const areas: Area[] = ['fullbody', 'superiore', 'inferiore']
const goals: Goal[] = ['massa', 'forza', 'dimagrimento', 'tonificazione']
const levels: GymLevel[] = ['principiante', 'intermedio', 'avanzato']

export default function Gym() {
  const plan = gymPlanStore.use()
  const [editing, setEditing] = useState(false)

  if (!plan || editing) {
    return (
      <Screen title="Palestra" subtitle={plan ? 'Cambia obiettivo: storico e carichi restano salvati' : 'Crea la tua scheda: si adatta a ogni allenamento'}>
        <PlanWizard initial={plan} onDone={() => setEditing(false)} onCancel={plan ? () => setEditing(false) : undefined} />
      </Screen>
    )
  }
  return <PlanOverview plan={plan} onEdit={() => setEditing(true)} />
}

function PlanWizard({ initial, onDone, onCancel }: { initial: GymPlan | null; onDone: () => void; onCancel?: () => void }) {
  const [area, setArea] = useState<Area>(initial?.area ?? 'fullbody')
  const [goal, setGoal] = useState<Goal>(initial?.goal ?? 'massa')
  const [days, setDays] = useState(initial?.daysPerWeek ?? 3)
  const [level, setLevel] = useState<GymLevel>(initial?.level ?? 'principiante')

  const create = () => {
    gymPlanStore.set(createPlan(area, goal, level, days))
    gymDraftStore.set(null)
    onDone()
  }

  return (
    <>
      <h2 className="section-title">Zona</h2>
      <div className="pick-grid pick-grid--3">
        {areas.map((a) => (
          <button key={a} className={`pick ${area === a ? 'pick--on' : ''}`} onClick={() => setArea(a)}>
            <span className="pick__icon" aria-hidden="true">{areaIcons[a]}</span>
            <strong>{areaLabels[a]}</strong>
          </button>
        ))}
      </div>

      <h2 className="section-title">Obiettivo</h2>
      <div className="pick-grid">
        {goals.map((g) => (
          <button key={g} className={`pick ${goal === g ? 'pick--on' : ''}`} onClick={() => setGoal(g)}>
            <span className="pick__icon" aria-hidden="true">{goalIcons[g]}</span>
            <strong>{goalLabels[g]}</strong>
            <span>{goalHints[g]}</span>
          </button>
        ))}
      </div>

      <h2 className="section-title">Giorni a settimana</h2>
      <div className="chips">
        {[2, 3, 4, 5].map((n) => (
          <button key={n} className={`chip ${days === n ? 'chip--on' : ''}`} onClick={() => setDays(n)}>{n} giorni</button>
        ))}
      </div>

      <h2 className="section-title">Livello</h2>
      <div className="segmented segmented--full">
        {levels.map((l) => (
          <button key={l} className={level === l ? 'on' : ''} onClick={() => setLevel(l)}>{gymLevelLabels[l]}</button>
        ))}
      </div>

      <p className="muted small">
        Ogni {CYCLE_WEEKS} settimane gli esercizi ruotano e la scheda aggiunge un richiamo per il muscolo che hai allenato meno.
        Carichi e ripetizioni salgono da soli quando completi tutte le serie.
      </p>
      <button className="button" onClick={create}>{initial ? 'Crea nuova scheda' : 'Crea la mia scheda'}</button>
      {onCancel && <button className="button button--ghost" onClick={onCancel}>Annulla</button>}
    </>
  )
}

function PlanOverview({ plan, onEdit }: { plan: GymPlan; onEdit: () => void }) {
  const navigate = useNavigate()
  const draft = gymDraftStore.use()
  const progress = gymProgressStore.use()
  const sessions = gymSessionsStore.use()
  const [open, setOpen] = useState<string | null>(null)
  const [confirmRotate, setConfirmRotate] = useState(false)

  const perCycle = sessionsPerCycle(plan)
  const week = Math.min(CYCLE_WEEKS, Math.floor(plan.sessionsInCycle / plan.daysPerWeek) + 1)
  const next = plan.days[plan.nextDay] ?? plan.days[0]

  const start = (dayIndex: number) => {
    if (draft && draft.planId === plan.id) {
      navigate('/palestra/seduta')
      return
    }
    gymDraftStore.set(startDraft(plan, dayIndex))
    navigate('/palestra/seduta')
  }

  return (
    <Screen title="Palestra" subtitle="La tua scheda si aggiorna a ogni seduta">
      {draft && (
        <Link to="/palestra/seduta" className="card gym-resume">
          <strong className="upper">Seduta in corso</strong>
          <span className="muted">{plan.days[draft.dayIndex]?.name} · tocca per riprendere</span>
        </Link>
      )}

      <div className="card featured featured--gym">
        <span className="pill pill--accent">Ciclo {plan.cycle} · settimana {week} di {CYCLE_WEEKS}</span>
        <h3 className="featured__title">{planTitle(plan)}</h3>
        <span className="pill">{plan.daysPerWeek} giorni · {gymLevelLabels[plan.level].toLowerCase()}</span>
        <div className="challenge__bar challenge__bar--dark"><div style={{ width: `${(plan.sessionsInCycle / perCycle) * 100}%` }} /></div>
        <span className="muted small">{plan.sessionsInCycle} di {perCycle} sedute prima della rotazione degli esercizi</span>
        <button className="button" onClick={() => start(plan.nextDay)}>
          {draft ? 'Riprendi seduta' : `Inizia ${next.name.split(' · ')[0]}`}
        </button>
      </div>

      {plan.changes && plan.changes.length > 0 && (
        <div className="card gym-news">
          <strong className="upper">🔄 Nuovo ciclo {plan.cycle}</strong>
          <span className="muted small">Esercizi nuovi in scheda:</span>
          <ul className="gym-news__list">{plan.changes.map((c) => <li key={c}>{c}</li>)}</ul>
          <button className="button button--ghost button--sm" onClick={() => gymPlanStore.set({ ...plan, changes: undefined })}>Ok</button>
        </div>
      )}

      <h2 className="section-title">La tua scheda</h2>
      {plan.days.map((d, di) => (
        <div key={di} className={`card gym-day ${di === plan.nextDay ? 'gym-day--next' : ''}`}>
          <div className="card__head">
            <strong className="upper">{d.name}</strong>
            {di === plan.nextDay && <span className="badge">Prossimo</span>}
          </div>
          <ul className="list">
            {d.items.map((it, ii) => {
              const e = gymExercises[it.exerciseId]
              const pr = progress[it.exerciseId]
              const key = `${di}-${ii}`
              return (
                <li key={key}>
                  <div className="row gym-item">
                    <button className="gym-item__main" onClick={() => setOpen(open === key ? null : key)} aria-expanded={open === key}>
                      <span className="row__icon" aria-hidden="true">{e.icon}</span>
                      <span className="row__body">
                        <strong>{e.name}</strong>
                        <span className="muted small">
                          {it.sets} × {it.repMin}–{it.repMax}
                          {pr && pr.kg > 0 ? ` · ${fmtKg(pr.kg)} kg` : ''} · rec. {it.restSec}s
                        </span>
                      </span>
                      {it.boost && <span className="badge badge--boost">Richiamo</span>}
                    </button>
                    <button className="gym-item__swap" onClick={() => gymPlanStore.set(swapItem(plan, di, ii))} aria-label={`Cambia ${e.name}`}>⇄</button>
                  </div>
                  {open === key && (
                    <div className="row__detail">
                      <span>{e.tip}</span>
                      <span className="small">
                        Muscoli: {[e.primary, ...e.secondary].map((m) => gymMuscleLabels[m]).join(', ')}
                        {it.boost ? ` · aggiunto perché ${gymMuscleLabels[it.boost].toLowerCase()} è il gruppo meno allenato` : ''}
                      </span>
                      <a className="video-links" target="_blank" rel="noreferrer"
                        href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`come fare ${e.name} palestra`)}`}>
                        Cerca un video su YouTube ↗
                      </a>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
          {d.finisher && <p className="muted small">🔥 Finale: {d.finisher}</p>}
          <button className="button button--ghost button--sm" onClick={() => start(di)} disabled={!!draft}>Inizia questo giorno</button>
        </div>
      ))}

      <MuscleBalance plan={plan} />

      <div className="card__actions">
        <button className="button button--ghost" onClick={onEdit}>Cambia obiettivo</button>
        <button className="button button--ghost" onClick={() => setConfirmRotate(true)}>Ruota esercizi</button>
      </div>
      {confirmRotate && (
        <div className="card">
          <p>Passare subito al ciclo {plan.cycle + 1}? Gli esercizi cambiano, i carichi salvati restano.</p>
          <div className="card__actions">
            <button className="button" onClick={() => { gymPlanStore.set(nextCycle(plan)); setConfirmRotate(false) }}>Ruota ora</button>
            <button className="button button--ghost" onClick={() => setConfirmRotate(false)}>Annulla</button>
          </div>
        </div>
      )}

      <h2 className="section-title">Storico palestra</h2>
      {sessions.length === 0 && <Placeholder>Registra la prima seduta e la vedrai qui, con serie e carichi.</Placeholder>}
      <GymSessionList />
    </Screen>
  )
}

function MuscleBalance({ plan }: { plan: GymPlan }) {
  const sessions = gymSessionsStore.use()
  const [now] = useState(() => Date.now())
  const since = new Date(now - 14 * 86_400_000)
  const hasLogs = sessions.some((s) => new Date(s.finishedAt) >= since)
  const vol = hasLogs ? loggedVolume(sessions, since) : planVolume(plan.days)
  const muscles = targetMuscles(plan.area)
  const max = Math.max(1, ...muscles.map((m) => vol[m]))
  const weakest = muscles.reduce((a, b) => (vol[b] < vol[a] ? b : a))

  return (
    <>
      <h2 className="section-title">Equilibrio muscolare</h2>
      <div className="card">
        <span className="muted small">{hasLogs ? 'Serie fatte negli ultimi 14 giorni' : 'Serie previste a settimana dalla scheda'}</span>
        <ul className="bars">
          {muscles.map((m) => (
            <li key={m} className={m === weakest ? 'bars--low' : ''}>
              <span>{gymMuscleLabels[m]}</span>
              <div className="bars__track"><div style={{ width: `${(vol[m] / max) * 100}%` }} /></div>
              <strong>{fmtKg(vol[m])}</strong>
            </li>
          ))}
        </ul>
        <span className="muted small">Al prossimo ciclo la scheda dà più spazio a: <strong className="accent">{gymMuscleLabels[weakest]}</strong></span>
      </div>
    </>
  )
}

export function GymSessionList({ limit = 30 }: { limit?: number }) {
  const sessions = gymSessionsStore.use()
  const [open, setOpen] = useState<string | null>(null)
  return (
    <ul className="list">
      {sessions.slice(0, limit).map((s) => {
        const sets = s.exercises.reduce((t, e) => t + e.sets.filter((x) => x.done).length, 0)
        const tonnage = s.exercises.reduce((t, e) => t + e.sets.filter((x) => x.done).reduce((u, x) => u + x.kg * x.reps, 0), 0)
        const sec = (new Date(s.finishedAt).getTime() - new Date(s.startedAt).getTime()) / 1000
        return (
          <li key={s.id}>
            <button className="row" onClick={() => setOpen(open === s.id ? null : s.id)} aria-expanded={open === s.id}>
              <span className="row__icon" aria-hidden="true"><span className="check">✓</span></span>
              <span className="row__body">
                <strong>{s.dayName}</strong>
                <span className="muted small">{formatWhen(s.finishedAt)} · {sets} serie{tonnage > 0 ? ` · ${fmtKg(tonnage)} kg sollevati` : ''}</span>
              </span>
              <span className="muted small">{formatDuration(sec)}</span>
            </button>
            {open === s.id && (
              <div className="row__detail">
                {s.exercises.map((e) => (
                  <span key={e.exerciseId}><strong>{gymExercises[e.exerciseId]?.name ?? e.exerciseId}</strong>: {formatSets(e.sets.filter((x) => x.done))}</span>
                ))}
                {s.changes.length > 0 && (
                  <span className="accent small">{s.changes.join(' · ')}</span>
                )}
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
