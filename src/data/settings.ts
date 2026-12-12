import { createStore } from './storage'

export type Settings = { sound: boolean; vibration: boolean }
export const settingsStore = createStore<Settings>('menga.settings.v1', { sound: true, vibration: true })
