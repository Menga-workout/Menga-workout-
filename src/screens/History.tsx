import { useState } from 'react'
import Screen, { Placeholder } from '../components/Screen'
import { bestStreak, dayKey, formatDuration, formatWhen, historyStore, streak } from '../data/history'
import { estimateKcal } from '../data/weight'
import WeightCard, { WaistCard } from '../components/WeightCard'

const weekdays = ['L', 'M', 'M', 'G', 'V', 'S', 'D']
const monthFmt = new Intl.DateTimeFormat('it-IT', { month: 'long', year: 'numeric' })

export default function History() {
  const sessions = historyStore.use()
  const [now] = useState(() => new Date())
  const [month, setMonth] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1))

  const totalSec = sessions.reduce((t, s) => t + s.durationSec, 0)
  const current = streak(sessions, now)
  const best = bestStreak(sessions)

  // Giorni del mese con almeno un allenamento.
  const counts = new Map<string, number>()
  sessions.forEach((s) => {
    const k = dayKey(new Date(s.finishedAt))
    counts.set(k, (counts.get(k) ?? 0) + 1)
  })
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const offset = (month.getDay() + 6) % 7
  const todayKey = dayKey(now)
  const shift = (d: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + d, 1))

  return (
    <Screen title="Progressi" subtitle="I tuoi allenamenti completati">
      <div className="card summary">
        <div className="stat2"><span className="stat2__icon">🏅</span><strong>{sessions.length}</strong><span>allenamenti</span></div>
        <div className="stat2"><span className="stat2__icon">🔥</span><strong>{estimateKcal(totalSec)}</strong><span>kcal (stima)</span></div>
        <div className="stat2"><span className="stat2__icon">⏱️</span><strong>{Math.round(totalSec / 60)}</strong><span>minuti</span></div>
      </div>

      <div className="card">
        <div className="cal__head">
          <button onClick={() => shift(-1)} aria-label="Mese precedente">‹</button>
          <strong className="cal__title">{monthFmt.format(month)}</strong>
          <button onClick={() => shift(1)} aria-label="Mese successivo">›</button>
        </div>
        <div className="cal">
          {weekdays.map((w, i) => <span key={i} className="cal__wd">{w}</span>)}
          {Array.from({ length: offset }, (_, i) => <span key={'e' + i} />)}
          {Array.from({ length: daysInMonth }, (_, i) => {
            const k = dayKey(new Date(month.getFullYear(), month.getMonth(), i + 1))
            const n = counts.get(k) ?? 0
            return (
              <span key={k} className={`cal__day ${n ? 'cal__day--done' : ''} ${k === todayKey ? 'cal__day--today' : ''}`}
                title={n ? `${n} allenament${n === 1 ? 'o' : 'i'}` : undefined}>
                {i + 1}
              </span>
            )
          })}
        </div>
        <div className="records">
          <div><span className="muted">Serie di giorni</span><strong>🔥 {current}</strong></div>
          <div className="records__r"><span className="muted">Record personale</span><strong>{best} {best === 1 ? 'giorno' : 'giorni'}</strong></div>
        </div>
      </div>

      <WeightCard />
      <WaistCard />

      <h2 className="section-title">Allenamenti</h2>
      {sessions.length === 0 && <Placeholder>Completa un allenamento e lo vedrai qui.</Placeholder>}
      <SessionList limit={50} />
    </Screen>
  )
}

export function SessionList({ limit }: { limit: number }) {
  const sessions = historyStore.use()
  if (sessions.length === 0) return null
  return (
    <ul className="list">
      {sessions.slice(0, limit).map((s) => (
        <li key={s.id} className="row row--static">
          <span className="row__icon" aria-hidden="true"><span className="check">✓</span></span>
          <span className="row__body">
            <strong>{s.workoutName}</strong>
            <span className="muted small">{formatWhen(s.finishedAt)}</span>
          </span>
          <span className="muted small">{formatDuration(s.durationSec)}</span>
        </li>
      ))}
    </ul>
  )
}
