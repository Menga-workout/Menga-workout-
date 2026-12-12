import { useState } from 'react'
import Screen from '../components/Screen'
import { historyStore } from '../data/history'
import { settingsStore } from '../data/settings'
import { customWorkoutsStore } from '../data/workouts'

function Toggle({ label, hint, on, onChange }: { label: string; hint: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="toggle">
      <span className="row__body">
        <strong>{label}</strong>
        <span className="muted small">{hint}</span>
      </span>
      <input type="checkbox" role="switch" checked={on} onChange={(e) => onChange(e.target.checked)} />
    </label>
  )
}

export default function Settings() {
  const settings = settingsStore.use()
  const sessions = historyStore.use()
  const custom = customWorkoutsStore.use()
  const [confirmClear, setConfirmClear] = useState(false)

  const exportData = () => {
    const data = { app: 'menga-workout', exportedAt: new Date().toISOString(), history: sessions, customWorkouts: custom, settings }
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `menga-workout-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Screen title="Profilo" subtitle="Impostazioni e dati">
      <div className="card">
        <Toggle label="Suoni" hint="Beep al cambio esercizio e negli ultimi 3 secondi" on={settings.sound}
          onChange={(sound) => settingsStore.set({ ...settings, sound })} />
        <Toggle label="Vibrazione" hint="Solo su Android: iPhone non la supporta nel browser" on={settings.vibration}
          onChange={(vibration) => settingsStore.set({ ...settings, vibration })} />
      </div>

      <h2 className="section-title">I tuoi dati</h2>
      <div className="card">
        <p className="muted">I dati restano solo su questo telefono: {sessions.length} allenamenti nello storico, {custom.length} schede personalizzate.</p>
        <button className="button button--ghost" onClick={exportData}>Esporta i dati (JSON)</button>
        {confirmClear ? (
          <div className="card__actions">
            <button className="button button--danger" onClick={() => { historyStore.set([]); setConfirmClear(false) }}>Sì, cancella lo storico</button>
            <button className="button button--ghost" onClick={() => setConfirmClear(false)}>Annulla</button>
          </div>
        ) : (
          <button className="button button--ghost" onClick={() => setConfirmClear(true)} disabled={sessions.length === 0}>Cancella lo storico</button>
        )}
      </div>
      <img className="wordmark" src={`${import.meta.env.BASE_URL}icons/wordmark.jpg`} alt="Menga Workout" />
    </Screen>
  )
}
