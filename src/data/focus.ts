import { exerciseList } from './exercises'
import type { Level, Muscle, Workout } from './types'

// Schede generate per gruppo muscolare e livello ("Focus corpo").
export const focusMuscles: Muscle[] = ['core', 'petto', 'gambe', 'glutei', 'braccia', 'spalle', 'schiena', 'cardio']
export const levels: Level[] = ['principiante', 'intermedio', 'avanzato']

const levelRank: Record<Level, number> = { principiante: 0, intermedio: 1, avanzato: 2 }
const config: Record<Level, { count: number; seconds: number; rounds: number; rest: number }> = {
  principiante: { count: 5, seconds: 30, rounds: 2, rest: 20 },
  intermedio: { count: 6, seconds: 40, rounds: 3, rest: 15 },
  avanzato: { count: 7, seconds: 45, rounds: 3, rest: 10 },
}

// Muscoli affini per completare le schede quando gli esercizi specifici sono pochi.
const related: Record<Muscle, Muscle[]> = {
  core: ['cardio'], petto: ['braccia', 'spalle'], gambe: ['glutei'], glutei: ['gambe'],
  braccia: ['petto', 'spalle'], spalle: ['braccia', 'schiena'], schiena: ['spalle', 'glutei'], cardio: ['gambe', 'core'],
}

export function focusWorkout(muscle: Muscle, level: Level): Workout {
  const c = config[level]
  // Esercizi del muscolo fino al livello scelto; i più difficili per primi ai livelli alti.
  const pool = exerciseList
    .filter((e) => e.muscles.includes(muscle) && levelRank[e.level] <= levelRank[level])
    .sort((a, b) => (levelRank[b.level] - levelRank[a.level]) * (level === 'principiante' ? -1 : 1))
  if (pool.length < c.count) {
    const extra = exerciseList.filter((e) => !pool.includes(e) && levelRank[e.level] <= levelRank[level]
      && e.muscles.some((m) => related[muscle].includes(m)))
    pool.push(...extra.slice(0, c.count - pool.length))
  }
  const picks = Array.from({ length: c.count }, (_, i) => pool[i % pool.length])
  return {
    id: `focus-${muscle}-${level}`,
    name: '',
    rounds: c.rounds,
    restBetweenSteps: c.rest,
    restBetweenRounds: 45,
    steps: picks.filter(Boolean).map((e) => ({ exerciseId: e.id, kind: 'time' as const, seconds: c.seconds })),
  }
}
