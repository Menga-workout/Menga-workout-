import { createStore } from './storage'

export type Session = {
  id: string
  workoutId: string
  /** Nome copiato al momento: resta leggibile anche se la scheda viene eliminata. */
  workoutName: string
  /** Fine dell'allenamento, ISO 8601. */
  finishedAt: string
  durationSec: number
}

export const historyStore = createStore<Session[]>('menga.history.v1', [])

export function addSession(s: Omit<Session, 'id'>) {
  const id = 's-' + Date.now().toString(36)
  historyStore.set([{ id, ...s }, ...historyStore.get()])
}

/** Chiave del giorno locale, es. "2026-12-12". */
export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Lunedì 00:00 della settimana di `d`. */
export function startOfWeek(d: Date): Date {
  const r = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  r.setDate(r.getDate() - ((r.getDay() + 6) % 7))
  return r
}

/** Giorni consecutivi con almeno un allenamento, contando da oggi (o da ieri se oggi non ancora). */
export function streak(sessions: Session[], today = new Date()): number {
  const days = new Set(sessions.map((s) => dayKey(new Date(s.finishedAt))))
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1)
  let n = 0
  while (days.has(dayKey(d))) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

export function formatDuration(sec: number): string {
  const m = Math.round(sec / 60)
  return m < 1 ? `${Math.round(sec)} s` : `${m} min`
}

const dateFmt = new Intl.DateTimeFormat('it-IT', { weekday: 'short', day: 'numeric', month: 'short' })
const timeFmt = new Intl.DateTimeFormat('it-IT', { hour: '2-digit', minute: '2-digit' })
export const formatWhen = (iso: string) => {
  const d = new Date(iso)
  return `${dateFmt.format(d)} · ${timeFmt.format(d)}`
}

/** Serie più lunga di giorni consecutivi con almeno un allenamento. */
export function bestStreak(sessions: Session[]): number {
  const days = [...new Set(sessions.map((s) => dayKey(new Date(s.finishedAt))))].sort()
  let best = 0, run = 0, prev: Date | null = null
  for (const k of days) {
    const [y, m, d] = k.split('-').map(Number)
    const cur = new Date(y, m - 1, d)
    run = prev && Math.round((cur.getTime() - prev.getTime()) / 86_400_000) === 1 ? run + 1 : 1
    best = Math.max(best, run)
    prev = cur
  }
  return best
}
