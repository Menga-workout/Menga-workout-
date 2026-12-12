import { presetWorkouts } from './presets'
import { createStore } from './storage'
import type { Workout } from './types'

// Le schede personalizzate restano sul telefono, nel localStorage del browser.
export const customWorkoutsStore = createStore<Workout[]>('menga.customWorkouts.v1', [])

export function useCustomWorkouts() {
  const list = customWorkoutsStore.use()
  const save = (w: Workout) => {
    const cur = customWorkoutsStore.get()
    const exists = cur.some((x) => x.id === w.id)
    customWorkoutsStore.set(exists ? cur.map((x) => (x.id === w.id ? w : x)) : [...cur, w])
  }
  const remove = (id: string) => customWorkoutsStore.set(customWorkoutsStore.get().filter((x) => x.id !== id))
  return { list, save, remove }
}

export function findWorkout(id: string | undefined): Workout | undefined {
  if (!id) return undefined
  return presetWorkouts.find((w) => w.id === id) ?? customWorkoutsStore.get().find((w) => w.id === id)
}

/** Stima della durata in secondi (circa 3 s per ripetizione). */
export function estimateSeconds(w: Workout): number {
  const perRound = w.steps.reduce((t, s) => t + (s.kind === 'time' ? s.seconds : s.reps * 3), 0)
  const rests = w.rounds * Math.max(0, w.steps.length - 1) * w.restBetweenSteps + (w.rounds - 1) * w.restBetweenRounds
  return perRound * w.rounds + rests
}

export function newId() {
  return 'c-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}
