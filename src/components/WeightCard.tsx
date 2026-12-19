import { useState } from 'react'
import { logWeight, weightStore } from '../data/weight'
import { logWaist, waistStore } from '../data/waist'

const fmt = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short' })

type Point = { date: string; value: number }

function Chart({ points, unit, label }: { points: Point[]; unit: string; label: string }) {
  if (points.length < 2) return <p className="muted small">Registra almeno due misure per vedere il grafico.</p>
  const W = 320, H = 120, P = 8
  const vals = points.map((p) => p.value)
  const min = Math.min(...vals) - 0.5, max = Math.max(...vals) + 0.5
  const x = (i: number) => P + (i / (points.length - 1)) * (W - 2 * P)
  const y = (v: number) => P + (1 - (v - min) / (max - min)) * (H - 2 * P)
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ')
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      <path d={`${d} L${x(points.length - 1)},${H} L${x(0)},${H} Z`} fill="var(--accent)" opacity="0.15" />
      <path d={d} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {points.map((p, i) => <circle key={p.date} cx={x(i)} cy={y(p.value)} r="3.5" fill="var(--accent)"><title>{`${fmt.format(new Date(p.date))}: ${p.value} ${unit}`}</title></circle>)}
    </svg>
  )
}

type MeasureProps = {
  title: string
  unit: string
  placeholder: string
  range: [number, number]
  points: Point[]
  onSave: (v: number) => void
  note: string
}

/** Card con una misura che si registra ogni tanto (peso, vita…) e il suo grafico. */
function MeasureCard({ title, unit, placeholder, range, points, onSave, note }: MeasureProps) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState('')
  const vals = points.map((e) => e.value)
  const current = points.at(-1)
  const first = points[0]
  const diff = current && first && points.length > 1 ? Math.round((current.value - first.value) * 10) / 10 : null

  const save = () => {
    const v = Number(value.replace(',', '.'))
    if (v >= range[0] && v <= range[1]) {
      onSave(Math.round(v * 10) / 10)
      setEditing(false)
      setValue('')
    }
  }

  return (
    <>
      <div className="section-row">
        <h2 className="section-title">{title}</h2>
        <button className="button button--sm" onClick={() => setEditing(!editing)}>{editing ? 'Annulla' : 'Registra'}</button>
      </div>
      <div className="card">
        {editing && (
          <div className="weight-form">
            <input className="text" inputMode="decimal" placeholder={placeholder} value={value} autoFocus
              onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} />
            <span className="muted">{unit}</span>
            <button className="button button--sm" onClick={save}>Salva</button>
          </div>
        )}
        <div className="weight-head">
          <div>
            <span className="muted small upper">Attuale</span>
            <strong className="weight-now">{current ? `${current.value} ${unit}` : '—'}</strong>
            {diff != null && diff !== 0 && (
              <span className={`small ${diff < 0 ? 'text-success' : 'muted'}`}>{diff > 0 ? '+' : ''}{diff} {unit} dall’inizio</span>
            )}
          </div>
          {vals.length > 0 && (
            <div className="weight-mm">
              <span className="muted">Massimo</span><strong>{Math.max(...vals)}</strong>
              <span className="muted">Minimo</span><strong>{Math.min(...vals)}</strong>
            </div>
          )}
        </div>
        <Chart points={points.slice(-30)} unit={unit} label={`Andamento: ${title.toLowerCase()}`} />
        <p className="muted small">{note}</p>
      </div>
    </>
  )
}

export default function WeightCard() {
  const entries = weightStore.use()
  return (
    <MeasureCard title="Peso" unit="kg" placeholder="Es. 78,5" range={[20, 300]}
      points={entries.map((e) => ({ date: e.date, value: e.kg }))} onSave={(kg) => logWeight(kg)}
      note="Il peso serve anche per stimare le kcal bruciate." />
  )
}

export function WaistCard() {
  const entries = waistStore.use()
  return (
    <MeasureCard title="Circonferenza vita" unit="cm" placeholder="Es. 92" range={[40, 200]}
      points={entries.map((e) => ({ date: e.date, value: e.cm }))} onSave={(cm) => logWaist(cm)}
      note="Misura una volta a settimana, al mattino a digiuno, con il metro all’altezza dell’ombelico, senza stringere e senza trattenere il respiro. Per la salute conviene stare sotto 94 cm (uomini) o 80 cm (donne)." />
  )
}
