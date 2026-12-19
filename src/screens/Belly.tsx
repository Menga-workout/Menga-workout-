import { useState } from 'react'
import { Link } from 'react-router-dom'
import Screen from '../components/Screen'
import { WaistCard } from '../components/WeightCard'
import {
  BELLY_SESSIONS, BELLY_WEEKS, SESSIONS_PER_WEEK, bellyStore, bellyWorkout, kindInfo, phaseOfWeek, phases,
  resetBelly, sessionKind, stepsGoal, toggleWalk, weekOf,
} from '../data/belly'
import { exercises } from '../data/exercises'
import { estimateSeconds } from '../data/workouts'
import { dayKey } from '../data/history'

const wdFmt = new Intl.DateTimeFormat('it-IT', { weekday: 'narrow' })

const tips = [
  { icon: '⚖️', title: 'Piccolo deficit calorico', text: 'Mangia circa 300-500 kcal in meno di quelle che consumi: si perde mezzo chilo a settimana senza fame e senza perdere muscolo.' },
  { icon: '🍗', title: 'Proteine a ogni pasto', text: 'Carne bianca, pesce, uova, legumi, yogurt greco: saziano e proteggono i muscoli mentre dimagrisci.' },
  { icon: '🥦', title: 'Verdura e fibre', text: 'Riempi metà piatto di verdura. Preferisci cereali integrali a pane e pasta bianchi.' },
  { icon: '🥤', title: 'Meno zuccheri e alcol', text: 'Bibite, succhi, dolci e alcol sono le calorie che si accumulano più facilmente sulla pancia.' },
  { icon: '😴', title: 'Dormi 7-8 ore', text: 'Poco sonno e stress alzano la fame e il cortisolo, che favorisce il grasso addominale.' },
  { icon: '💧', title: 'Acqua', text: 'Bevi 1,5-2 litri al giorno. Spesso la “fame” tra i pasti è sete.' },
]

export default function Belly() {
  const state = bellyStore.use()
  const [now] = useState(() => new Date())
  const [showTips, setShowTips] = useState(false)

  const finished = state.done >= BELLY_SESSIONS
  const next = Math.min(BELLY_SESSIONS, state.done + 1)
  const week = weekOf(next)
  const phase = phaseOfWeek(week)
  const workout = bellyWorkout(next)
  const kind = sessionKind(next).kind
  const doneThisWeek = finished ? SESSIONS_PER_WEEK : state.done - (week - 1) * SESSIONS_PER_WEEK

  // Ultimi 7 giorni per la camminata.
  const last7 = Array.from({ length: 7 }, (_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + i))
  const todayKey = dayKey(now)
  const walkedToday = state.walks.includes(todayKey)
  const walks7 = last7.filter((d) => state.walks.includes(dayKey(d))).length

  return (
    <Screen title="Pancia piatta" subtitle={`Programma di ${BELLY_WEEKS} settimane: brucia, rinforza, cammina`}>
      <div className="card belly-note">
        <strong className="upper">💡 Da sapere</strong>
        <p>
          Il grasso non si toglie a zone: i soli addominali non fanno sparire la pancia. La pancia cala quando
          dimagrisci <b>in generale</b>, con un piccolo deficit calorico, e spesso è l’ultima a andarsene: serve pazienza.
        </p>
        <p className="muted">
          Per questo il programma unisce circuiti che bruciano tanto, lavoro su addome e postura e una camminata ogni giorno.
          Quando il grasso scende, sotto trovi un addome forte. Misura la vita ogni settimana: è il segnale più fedele.
        </p>
      </div>

      <div className="card">
        <div className="card__head">
          <strong className="streak__title">Settimana {week} di {BELLY_WEEKS}</strong>
          <span className="muted">{state.done}/{BELLY_SESSIONS} allenamenti</span>
        </div>
        <div className="challenge__bar challenge__bar--dark"><div style={{ width: `${(state.done / BELLY_SESSIONS) * 100}%` }} /></div>
        <div className="belly-phases">
          {phases.map((p, i) => (
            <span key={p.name} className={`belly-phase ${p === phase ? 'belly-phase--on' : ''} ${state.done >= (i + 1) * 2 * SESSIONS_PER_WEEK ? 'belly-phase--done' : ''}`}>
              {p.name}
            </span>
          ))}
        </div>
        <p className="muted small">Fase “{phase.name}”: {phase.goal}</p>
        <div className="belly-week">
          {Array.from({ length: SESSIONS_PER_WEEK }, (_, i) => {
            const n = (week - 1) * SESSIONS_PER_WEEK + i + 1
            const k = sessionKind(n).kind
            const state2 = i < doneThisWeek ? 'done' : n === next && !finished ? 'next' : 'locked'
            return (
              <span key={n} className={`belly-day belly-day--${state2}`}>
                <span aria-hidden="true">{state2 === 'done' ? '✓' : kindInfo[k].icon}</span>
                <span className="small">{kindInfo[k].label}</span>
              </span>
            )
          })}
        </div>
      </div>

      {finished ? (
        <div className="card">
          <h2>Programma completato! 🏆</h2>
          <p className="muted">Confronta la vita di oggi con quella iniziale. Puoi ripartire dalla fase “Massimo” rifacendo il programma.</p>
          <button className="button button--ghost" onClick={resetBelly}>Ricomincia il programma</button>
        </div>
      ) : (
        <div className="card">
          <div className="card__head">
            <h2>{kindInfo[kind].icon} {kindInfo[kind].label}</h2>
            <span className="muted small">~{Math.round(estimateSeconds(workout) / 60)} min</span>
          </div>
          <p className="muted">{kindInfo[kind].why}</p>
          <p className="muted small">
            {workout.steps.length} esercizi · {workout.rounds} giri · recupero {workout.restBetweenSteps}s
          </p>
          <ul className="day-steps">
            {workout.steps.map((st, i) => {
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
          <Link to={`/player/${workout.id}`} className="button">Inizia allenamento {next}</Link>
          <p className="muted small">Lascia almeno un giorno tra due allenamenti “Brucia”. Se un giorno è troppo duro, ripetilo prima di andare avanti.</p>
        </div>
      )}

      <div className="section-row">
        <h2 className="section-title">Camminata di oggi</h2>
        <span className="muted small">{walks7}/7 giorni</span>
      </div>
      <div className="card">
        <p>
          🚶 Obiettivo della settimana: <b>{stepsGoal(week).toLocaleString('it-IT')} passi</b> al giorno,
          oppure 30-45 minuti a passo svelto.
        </p>
        <p className="muted small">
          Muoversi durante la giornata brucia spesso più calorie dell’allenamento stesso. Scale, telefonate in piedi,
          una passeggiata dopo cena: tutto conta.
        </p>
        <div className="walk-days">
          {last7.map((d) => {
            const k = dayKey(d)
            return (
              <span key={k} className={`walk-day ${state.walks.includes(k) ? 'walk-day--on' : ''} ${k === todayKey ? 'walk-day--today' : ''}`}>
                {wdFmt.format(d).toUpperCase()}
              </span>
            )
          })}
        </div>
        <button className={`button ${walkedToday ? 'button--ghost' : ''}`} onClick={() => toggleWalk(now)}>
          {walkedToday ? '✓ Camminata fatta (tocca per annullare)' : 'Ho camminato oggi'}
        </button>
      </div>

      <WaistCard />

      <div className="section-row">
        <h2 className="section-title">Alimentazione</h2>
        <button className="button button--sm" onClick={() => setShowTips(!showTips)}>{showTips ? 'Chiudi' : 'Consigli'}</button>
      </div>
      <div className="card">
        <p>La pancia si toglie soprattutto a tavola: l’allenamento aiuta, ma da solo non basta.</p>
        {showTips && (
          <ul className="tips">
            {tips.map((t) => (
              <li key={t.title}>
                <span className="tips__icon" aria-hidden="true">{t.icon}</span>
                <span><strong>{t.title}</strong><br /><span className="muted small">{t.text}</span></span>
              </li>
            ))}
          </ul>
        )}
        <p className="muted small">Sono consigli generali. Se hai problemi di salute o vuoi un piano preciso, chiedi al medico o a un nutrizionista.</p>
      </div>
    </Screen>
  )
}
