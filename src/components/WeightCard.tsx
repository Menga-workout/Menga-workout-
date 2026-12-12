import { useState } from 'react'
import { logWeight, weightStore } from '../data/weight'

const fmt = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short' })

function Chart({ points }: { points: { date: string; kg: number }[] }) {
  if (points.length < 2) return <p className="muted small">Registra almeno due misure per vedere il grafico.</p>
  const W = 320, H = 120, P = 8
  const kgs = points.map((p) => p.kg)
  const min = Math.min(...kgs) - 0.5, max = Math.max(...kgs) + 0.5
  const x = (i: number) => P + (i / (points.length - 1)) * (W - 2 * P)
  const y = (kg: number) => P + (1 - (kg - min) / (max - min)) * (H - 2 * P)
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.kg).toFixed(1)}`).join(' ')
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Andamento del peso">
      <path d={`${d} L${x(points.length - 1)},${H} L${x(0)},${H} Z`} fill="var(--accent)" opacity="0.15" />
      <path d={d} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {points.map((p, i) => <circle key={p.date} cx={x(i)} cy={y(p.kg)} r="3.5" fill="var(--accent)"><title>{`${fmt.format(new Date(p.date))}: ${p.kg} kg`}</title></circle>)}
    </svg>
  )
}

export default function WeightCard() {
  const entries = weightStore.use()
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState('')
  const kgs = entries.map((e) => e.kg)
  const current = entries.at(-1)

  const save = () => {
    const kg = Number(value.replace(',', '.'))
    if (kg >= 20 && kg <= 300) {
      logWeight(Math.round(kg * 10) / 10)
      setEditing(false)
      setValue('')
    }
  }

  return (
    <>
      <div className="section-row">
        <h2 className="section-title">Peso</h2>
        <button className="button button--sm" onClick={() => setEditing(!editing)}>{editing ? 'Annulla' : 'Registra'}</button>
      </div>
      <div className="card">
        {editing && (
          <div className="weight-form">
            <input className="text" inputMode="decimal" placeholder="Es. 78,5" value={value} autoFocus
              onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} />
            <span className="muted">kg</span>
            <button className="button button--sm" onClick={save}>Salva</button>
          </div>
        )}
        <div className="weight-head">
          <div>
            <span className="muted small upper">Attuale</span>
            <strong className="weight-now">{current ? `${current.kg} kg` : '—'}</strong>
          </div>
          {kgs.length > 0 && (
            <div className="weight-mm">
              <span className="muted">Massimo</span><strong>{Math.max(...kgs)}</strong>
              <span className="muted">Minimo</span><strong>{Math.min(...kgs)}</strong>
            </div>
          )}
        </div>
        <Chart points={entries.slice(-30)} />
        <p className="muted small">Il peso serve anche per stimare le kcal bruciate.</p>
      </div>
    </>
  )
}
