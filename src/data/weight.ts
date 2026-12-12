import { createStore } from './storage'

export type WeightEntry = { date: string; kg: number }
export const weightStore = createStore<WeightEntry[]>('menga.weight.v1', [])

/** Una misura al giorno: la nuova sostituisce quella dello stesso giorno. */
export function logWeight(kg: number, date = new Date()) {
  const day = date.toISOString().slice(0, 10)
  const list = weightStore.get().filter((w) => w.date.slice(0, 10) !== day)
  weightStore.set([...list, { date: date.toISOString(), kg }].sort((a, b) => a.date.localeCompare(b.date)))
}

export const currentWeight = () => weightStore.get().at(-1)?.kg

/** Stima delle kcal: MET medio 6 per allenamento a corpo libero, peso di default 70 kg. */
export function estimateKcal(durationSec: number, kg = currentWeight() ?? 70) {
  return Math.round(6 * kg * (durationSec / 3600))
}
