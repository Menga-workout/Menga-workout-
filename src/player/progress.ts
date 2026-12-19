import { createStore } from '../data/storage'

/** Allenamento lasciato a metà: si riprende dalla stessa fase. */
export type PlayerProgress = {
  workoutId: string
  index: number
  /** Secondi rimasti nella fase (se a tempo). */
  remaining: number
  /** Inizio dell'allenamento (ISO), per la durata totale. */
  startedAt: string | null
  savedAt: string
}

/** Dopo questo tempo un allenamento lasciato a metà non si riprende più. */
const MAX_AGE_MS = 12 * 60 * 60 * 1000

export const playerProgressStore = createStore<PlayerProgress | null>('menga.player', null)

export function activeProgress(p: PlayerProgress | null, now = Date.now()): PlayerProgress | null {
  if (!p) return null
  return now - new Date(p.savedAt).getTime() > MAX_AGE_MS ? null : p
}
