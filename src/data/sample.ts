import type { Exercise, Workout } from './types'

// Dati provvisori: la libreria completa e le schede arrivano nel prossimo blocco.
export const exercises: Record<string, Exercise> = {
  'jumping-jack': { id: 'jumping-jack', name: 'Jumping jack', icon: '🤸' },
  squat: { id: 'squat', name: 'Squat', icon: '🦵' },
  'push-up': { id: 'push-up', name: 'Push-up', icon: '💪' },
  affondi: { id: 'affondi', name: 'Affondi alternati', icon: '🚶' },
  plank: { id: 'plank', name: 'Plank', icon: '🧱' },
  'mountain-climber': { id: 'mountain-climber', name: 'Mountain climber', icon: '⛰️' },
}

export const sampleWorkout: Workout = {
  id: 'full-body-20',
  name: 'Full body 20 min',
  rounds: 3,
  restBetweenSteps: 15,
  restBetweenRounds: 60,
  steps: [
    { exerciseId: 'jumping-jack', kind: 'time', seconds: 40 },
    { exerciseId: 'squat', kind: 'reps', reps: 15 },
    { exerciseId: 'push-up', kind: 'reps', reps: 10 },
    { exerciseId: 'affondi', kind: 'time', seconds: 40 },
    { exerciseId: 'plank', kind: 'time', seconds: 30 },
    { exerciseId: 'mountain-climber', kind: 'time', seconds: 30 },
  ],
}
