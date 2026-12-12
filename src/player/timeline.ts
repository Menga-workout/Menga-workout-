import type { Workout } from '../data/types'

export type Phase =
  | { type: 'prepare'; seconds: number; nextExerciseId: string }
  | { type: 'work'; exerciseId: string; seconds: number | null; reps?: number; round: number }
  | { type: 'rest'; seconds: number; nextExerciseId: string; roundRest: boolean }

export const PREPARE_SECONDS = 10

/** Trasforma una scheda in una sequenza lineare di fasi: preparazione, lavoro, recupero. */
export function buildTimeline(w: Workout): Phase[] {
  const phases: Phase[] = []
  if (w.steps.length === 0) return phases
  phases.push({ type: 'prepare', seconds: PREPARE_SECONDS, nextExerciseId: w.steps[0].exerciseId })

  for (let round = 1; round <= w.rounds; round++) {
    w.steps.forEach((step, i) => {
      phases.push(
        step.kind === 'time'
          ? { type: 'work', exerciseId: step.exerciseId, seconds: step.seconds, round }
          : { type: 'work', exerciseId: step.exerciseId, seconds: null, reps: step.reps, round },
      )
      const lastStep = i === w.steps.length - 1
      const lastRound = round === w.rounds
      if (lastStep && lastRound) return
      const rest = lastStep ? w.restBetweenRounds : w.restBetweenSteps
      if (rest > 0) {
        const nextExerciseId = lastStep ? w.steps[0].exerciseId : w.steps[i + 1].exerciseId
        phases.push({ type: 'rest', seconds: rest, nextExerciseId, roundRest: lastStep })
      }
    })
  }
  return phases
}

export function formatTime(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}
