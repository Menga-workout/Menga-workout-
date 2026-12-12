export type Muscle = 'gambe' | 'glutei' | 'petto' | 'spalle' | 'braccia' | 'schiena' | 'core' | 'cardio'
export type Level = 'principiante' | 'intermedio' | 'avanzato'

export type Exercise = {
  id: string
  name: string
  icon: string
  muscles: Muscle[]
  level: Level
  description: string
}

/** Un esercizio dentro una scheda: a tempo (secondi) oppure a ripetizioni. */
export type WorkoutStep =
  | { exerciseId: string; kind: 'time'; seconds: number }
  | { exerciseId: string; kind: 'reps'; reps: number }

export type Workout = {
  id: string
  name: string
  description?: string
  /** true per le schede create dall'utente (modificabili). */
  custom?: boolean
  rounds: number
  /** Recupero tra un esercizio e l'altro, in secondi. */
  restBetweenSteps: number
  /** Recupero tra un giro e l'altro, in secondi. */
  restBetweenRounds: number
  steps: WorkoutStep[]
}
