import type { Workout } from './types'

export const presetWorkouts: Workout[] = [
  {
    id: 'full-body-20',
    name: 'Full body',
    description: 'Tutto il corpo, adatto a ogni giorno.',
    rounds: 3, restBetweenSteps: 15, restBetweenRounds: 60,
    steps: [
      { exerciseId: 'jumping-jack', kind: 'time', seconds: 40 },
      { exerciseId: 'squat', kind: 'reps', reps: 15 },
      { exerciseId: 'push-up-ginocchia', kind: 'reps', reps: 10 },
      { exerciseId: 'affondi', kind: 'time', seconds: 40 },
      { exerciseId: 'plank', kind: 'time', seconds: 30 },
      { exerciseId: 'mountain-climber', kind: 'time', seconds: 30 },
    ],
  },
  {
    id: 'core-10',
    name: 'Addome express',
    description: 'Circuito veloce per il core.',
    rounds: 2, restBetweenSteps: 10, restBetweenRounds: 30,
    steps: [
      { exerciseId: 'crunch', kind: 'time', seconds: 40 },
      { exerciseId: 'dead-bug', kind: 'time', seconds: 40 },
      { exerciseId: 'bicycle-crunch', kind: 'time', seconds: 40 },
      { exerciseId: 'plank', kind: 'time', seconds: 40 },
      { exerciseId: 'russian-twist', kind: 'time', seconds: 40 },
    ],
  },
  {
    id: 'tabata-cardio',
    name: 'Tabata cardio',
    description: '20 s a tutta, 10 s di pausa. Breve e intenso.',
    rounds: 2, restBetweenSteps: 10, restBetweenRounds: 60,
    steps: [
      { exerciseId: 'jumping-jack', kind: 'time', seconds: 20 },
      { exerciseId: 'high-knees', kind: 'time', seconds: 20 },
      { exerciseId: 'skater', kind: 'time', seconds: 20 },
      { exerciseId: 'mountain-climber', kind: 'time', seconds: 20 },
      { exerciseId: 'jump-squat', kind: 'time', seconds: 20 },
      { exerciseId: 'butt-kicks', kind: 'time', seconds: 20 },
      { exerciseId: 'burpees', kind: 'time', seconds: 20 },
      { exerciseId: 'corsa-sul-posto', kind: 'time', seconds: 20 },
    ],
  },
  {
    id: 'gambe-glutei',
    name: 'Gambe e glutei',
    description: 'Forza per la parte inferiore.',
    rounds: 3, restBetweenSteps: 20, restBetweenRounds: 60,
    steps: [
      { exerciseId: 'squat', kind: 'reps', reps: 20 },
      { exerciseId: 'affondi-indietro', kind: 'reps', reps: 16 },
      { exerciseId: 'ponte-glutei', kind: 'reps', reps: 15 },
      { exerciseId: 'sumo-squat', kind: 'reps', reps: 15 },
      { exerciseId: 'wall-sit', kind: 'time', seconds: 40 },
      { exerciseId: 'calf-raise', kind: 'reps', reps: 20 },
    ],
  },
  {
    id: 'upper-body',
    name: 'Parte superiore',
    description: 'Petto, spalle, braccia e schiena.',
    rounds: 3, restBetweenSteps: 20, restBetweenRounds: 60,
    steps: [
      { exerciseId: 'push-up', kind: 'reps', reps: 10 },
      { exerciseId: 'superman', kind: 'reps', reps: 12 },
      { exerciseId: 'dip-sedia', kind: 'reps', reps: 10 },
      { exerciseId: 'y-t-raise', kind: 'reps', reps: 10 },
      { exerciseId: 'plank-shoulder-tap', kind: 'time', seconds: 30 },
    ],
  },
]
