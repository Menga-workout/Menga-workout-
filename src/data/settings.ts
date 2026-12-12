import { createStore } from './storage'

export type Settings = { sound: boolean; vibration: boolean; weeklyGoal: number }
const defaults: Settings = { sound: true, vibration: true, weeklyGoal: 3 }
const store = createStore<Partial<Settings>>('menga.settings.v1', defaults)

// Unisce i valori salvati con i default, così le impostazioni nuove hanno sempre un valore.
let lastRaw: Partial<Settings> | undefined
let merged: Settings = defaults
const get = (): Settings => {
  const raw = store.get()
  if (raw !== lastRaw) {
    lastRaw = raw
    merged = { ...defaults, ...raw }
  }
  return merged
}

export const settingsStore = {
  get,
  set: (s: Settings) => store.set(s),
  use: () => {
    store.use()
    return get()
  },
}
