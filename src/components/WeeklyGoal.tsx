import { dayKey, historyStore, startOfWeek } from '../data/history'
import { settingsStore } from '../data/settings'

const labels = ['L', 'M', 'M', 'G', 'V', 'S', 'D']

export default function WeeklyGoal({ now }: { now: Date }) {
  const sessions = historyStore.use()
  const settings = settingsStore.use()
  const goal = settings.weeklyGoal
  const monday = startOfWeek(now)
  const doneDays = new Set(sessions.map((s) => dayKey(new Date(s.finishedAt))))
  const todayKey = dayKey(now)
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)
    return { key: dayKey(d), date: d.getDate(), label: labels[i] }
  })
  const activeDays = week.filter((d) => doneDays.has(d.key)).length
  const setGoal = (g: number) => settingsStore.set({ ...settings, weeklyGoal: Math.min(7, Math.max(1, g)) })

  return (
    <div className="card goal">
      <div className="goal__head">
        <span className="streak__title">Obiettivo settimanale</span>
        <span className="goal__count">
          <button className="goal__btn" onClick={() => setGoal(goal - 1)} aria-label="Riduci obiettivo">−</button>
          <strong className={activeDays >= goal ? 'ok' : ''}>{activeDays}</strong>/{goal}
          <button className="goal__btn" onClick={() => setGoal(goal + 1)} aria-label="Aumenta obiettivo">+</button>
        </span>
      </div>
      <div className="goal__days">
        {week.map((d) => (
          <div key={d.key} className="goal__day">
            <span className="muted small">{d.label}</span>
            <span className={`dot dot--lg ${doneDays.has(d.key) ? 'dot--done' : ''} ${d.key === todayKey ? 'dot--today' : ''}`}>
              {doneDays.has(d.key) ? '✓' : d.date}
            </span>
          </div>
        ))}
      </div>
      {doneDays.has(todayKey) && (
        <div className="goal__msg">
          <img src={`${import.meta.env.BASE_URL}icons/logo-m.png`} alt="" />
          <p>{activeDays >= goal ? 'Obiettivo della settimana raggiunto! Grande lavoro 🔥' : 'Allenamento di oggi completato! Ci vediamo domani 💪'}</p>
        </div>
      )}
    </div>
  )
}
