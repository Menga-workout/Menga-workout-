import { useCallback, useSyncExternalStore } from 'react'
import { presetWorkouts } from './presets'
import type { Workout } from './types'

// Le schede personalizzate restano sul telefono, nel localStorage del browser.
const KEY = 'menga.customWorkouts.v1'
const listeners = new Set<() => void>()
let cache: Workout[] | null = null

function read(): Workout[] {
  if (cache) return cache
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? '[]') as Workout[]
  } catch {
    cache = []
  }
  return cache
}

function write(list: Workout[]) {
  cache = list
  localStorage.setItem(KEY, JSON.stringify(list))
  listeners.forEach((l) => l())
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useCustomWorkouts() {
  const list = useSyncExternalStore(subscribe, read)
  const save = useCallback((w: Workout) => {
    const cur = read()
    const exists = cur.some((x) => x.id === w.id)
    write(exists ? cur.map((x) => (x.id === w.id ? w : x)) : [...cur, w])
  }, [])
  const remove = useCallback((id: string) => write(read().filter((x) => x.id !== id)), [])
  return { list, save, remove }
}

export function findWorkout(id: string | undefined): Workout | undefined {
  if (!id) return undefined
  return presetWorkouts.find((w) => w.id === id) ?? read().find((w) => w.id === id)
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
