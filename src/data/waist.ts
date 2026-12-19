import { createStore } from './storage'

/** Circonferenza vita in cm, una misura al giorno. */
export type WaistEntry = { date: string; cm: number }
export const waistStore = createStore<WaistEntry[]>('menga.waist.v1', [])

export function logWaist(cm: number, date = new Date()) {
  const day = date.toISOString().slice(0, 10)
  const list = waistStore.get().filter((w) => w.date.slice(0, 10) !== day)
  waistStore.set([...list, { date: date.toISOString(), cm }].sort((a, b) => a.date.localeCompare(b.date)))
}
