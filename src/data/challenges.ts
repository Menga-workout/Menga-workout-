import { createStore } from './storage'
import type { Workout, WorkoutStep } from './types'

export type Challenge = {
  id: string
  days: number
  title: string
  subtitle: string
  description: string
  color: string
  /** Esercizi a rotazione; la durata cresce con i giorni. */
  pool: string[]
}

export const challenges: Challenge[] = [
  {
    id: 'addome-14', days: 14, title: 'Addome d’acciaio', subtitle: '14 giorni',
    description: 'Due settimane di core, ogni giorno un po’ più intenso.',
    color: 'linear-gradient(135deg, #ff5f3a, #b8371f)',
    pool: ['crunch', 'dead-bug', 'bicycle-crunch', 'plank', 'leg-raise', 'russian-twist', 'mountain-climber', 'hollow-hold'],
  },
  {
    id: 'full-body-28', days: 28, title: 'Full body 28', subtitle: '28 giorni',
    description: 'Un mese per rimetterti in forma con tutto il corpo.',
    color: 'linear-gradient(135deg, #3b4a6b, #22293a)',
    pool: ['jumping-jack', 'squat', 'push-up-ginocchia', 'affondi', 'plank', 'ponte-glutei', 'mountain-climber', 'superman', 'skater', 'push-up'],
  },
  {
    id: 'gambe-21', days: 21, title: 'Gambe e glutei', subtitle: '21 giorni',
    description: 'Tre settimane per gambe più forti e glutei tonici.',
    color: 'linear-gradient(135deg, #ff8a3d, #c4552a)',
    pool: ['squat', 'affondi-indietro', 'ponte-glutei', 'sumo-squat', 'wall-sit', 'donkey-kick', 'calf-raise', 'jump-squat'],
  },
]

/** Ogni 4° giorno è di riposo. */
export const isRestDay = (day: number) => day % 4 === 0

export function challengeWorkout(c: Challenge, day: number): Workout {
  const progress = (day - 1) / Math.max(1, c.days - 1)
  const seconds = Math.round(25 + progress * 25) // da 25 a 50 secondi
  const count = 5 + Math.round(progress * 2)
  const steps: WorkoutStep[] = Array.from({ length: count }, (_, i) => ({
    exerciseId: c.pool[(i + day) % c.pool.length], kind: 'time', seconds,
  }))
  return {
    id: `sfida-${c.id}-g${day}`,
    name: `${c.title} · giorno ${day}`,
    rounds: progress < 0.5 ? 2 : 3,
    restBetweenSteps: 15, restBetweenRounds: 45,
    steps,
  }
}

/** Giorni completati per sfida. */
export const challengeProgress = createStore<Record<string, number>>('menga.challenges.v1', {})

export function parseChallengeWorkoutId(id: string): { challenge: Challenge; day: number } | undefined {
  const m = /^sfida-(.+)-g(\d+)$/.exec(id)
  const challenge = m && challenges.find((c) => c.id === m[1])
  return challenge ? { challenge, day: Number(m![2]) } : undefined
}

/** Da chiamare a fine allenamento: avanza la sfida se era il giorno successivo. */
export function markChallengeDay(workoutId: string) {
  const parsed = parseChallengeWorkoutId(workoutId)
  if (!parsed) return
  const cur = challengeProgress.get()
  const done = cur[parsed.challenge.id] ?? 0
  if (parsed.day !== done + 1) return
  // I giorni di riposo successivi si considerano fatti automaticamente.
  let next = parsed.day
  while (next < parsed.challenge.days && isRestDay(next + 1)) next++
  challengeProgress.set({ ...cur, [parsed.challenge.id]: next })
}

export function nextDay(c: Challenge, done: number) {
  return Math.min(c.days, done + 1)
}
