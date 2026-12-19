import { createStore } from './storage'
import type { Workout, WorkoutStep } from './types'
import { dayKey } from './history'

// Programma "Pancia piatta": 8 settimane, 4 allenamenti a settimana
// (2 "Brucia" full body ad alta intensità + 2 "Core e postura"), più la camminata ogni giorno.
// Il grasso non si toglie a zone: la pancia cala con il dimagrimento generale,
// quindi il programma punta a bruciare tanto e a rinforzare l'addome.

export const BELLY_WEEKS = 8
export const SESSIONS_PER_WEEK = 4
export const BELLY_SESSIONS = BELLY_WEEKS * SESSIONS_PER_WEEK

export type BellyKind = 'brucia' | 'core'
/** Ordine della settimana: si alterna così il recupero dell'addome. */
const weekPattern: { kind: BellyKind; variant: 0 | 1 }[] = [
  { kind: 'brucia', variant: 0 },
  { kind: 'core', variant: 0 },
  { kind: 'brucia', variant: 1 },
  { kind: 'core', variant: 1 },
]

type Phase = {
  name: string
  goal: string
  /** Brucia: lavoro/recupero in secondi, giri e due varianti di esercizi. */
  hiit: { work: number; rest: number; rounds: number; variants: [string[], string[]] }
  /** Core: esercizi (a tempo o a ripetizioni) e giri. */
  core: { rounds: number; rest: number; variants: [WorkoutStep[], WorkoutStep[]] }
}

const t = (exerciseId: string, seconds: number): WorkoutStep => ({ exerciseId, kind: 'time', seconds })
const r = (exerciseId: string, reps: number): WorkoutStep => ({ exerciseId, kind: 'reps', reps })

/** Una fase ogni 2 settimane: si lavora di più e si recupera di meno. */
export const phases: Phase[] = [
  {
    name: 'Partenza', goal: 'Senza salti: abitui fiato e articolazioni.',
    hiit: {
      work: 30, rest: 30, rounds: 3, variants: [
        ['squat', 'corsa-sul-posto', 'affondi-indietro', 'mountain-climber', 'sumo-squat', 'butt-kicks'],
        ['sumo-squat', 'jumping-jack', 'ponte-glutei', 'corsa-sul-posto', 'affondi-indietro', 'plank-shoulder-tap'],
      ],
    },
    core: {
      rounds: 2, rest: 20, variants: [
        [t('dead-bug', 30), t('bird-dog', 30), t('ponte-glutei', 30), t('plank', 20), t('vacuum', 20)],
        [r('reverse-crunch', 10), t('plank', 25), t('bird-dog', 30), t('superman', 30), t('vacuum', 20)],
      ],
    },
  },
  {
    name: 'Ritmo', goal: 'Più giri e meno pausa. Entrano i primi salti leggeri.',
    hiit: {
      work: 35, rest: 25, rounds: 4, variants: [
        ['squat', 'jumping-jack', 'affondi', 'mountain-climber', 'skater', 'butt-kicks'],
        ['sumo-squat', 'high-knees', 'affondi-indietro', 'plank-shoulder-tap', 'skater', 'corsa-sul-posto'],
      ],
    },
    core: {
      rounds: 3, rest: 20, variants: [
        [t('dead-bug', 40), t('plank', 30), r('reverse-crunch', 12), t('plank-laterale', 30), t('bird-dog', 40), t('vacuum', 30)],
        [r('crunch', 15), t('plank', 35), t('bicycle-crunch', 30), t('superman', 30), t('plank-laterale', 30), t('vacuum', 30)],
      ],
    },
  },
  {
    name: 'Spinta', goal: 'Esercizi esplosivi per i grandi muscoli: bruci di più.',
    hiit: {
      work: 40, rest: 20, rounds: 4, variants: [
        ['jump-squat', 'high-knees', 'affondi', 'burpees', 'skater', 'mountain-climber'],
        ['squat', 'burpees', 'skater', 'high-knees', 'affondi-indietro', 'mountain-climber'],
      ],
    },
    core: {
      rounds: 3, rest: 15, variants: [
        [r('leg-raise', 12), t('plank', 45), t('bicycle-crunch', 40), t('plank-laterale', 40), r('superman', 12), t('vacuum', 30)],
        [t('hollow-hold', 20), r('reverse-crunch', 15), t('plank-shoulder-tap', 40), t('dead-bug', 45), t('plank-laterale', 40), t('vacuum', 35)],
      ],
    },
  },
  {
    name: 'Massimo', goal: 'Il circuito più duro: 45 s a tutta, 15 s di pausa.',
    hiit: {
      work: 45, rest: 15, rounds: 5, variants: [
        ['burpees', 'jump-squat', 'high-knees', 'skater', 'mountain-climber', 'affondi'],
        ['jump-squat', 'mountain-climber', 'burpees', 'affondi', 'high-knees', 'skater'],
      ],
    },
    core: {
      rounds: 3, rest: 15, variants: [
        [t('hollow-hold', 30), r('reverse-crunch', 15), t('plank-shoulder-tap', 40), t('russian-twist', 40), t('plank-laterale', 50), r('leg-raise', 15), t('vacuum', 40)],
        [t('plank', 60), r('leg-raise', 15), t('bicycle-crunch', 45), t('hollow-hold', 30), t('bird-dog', 45), t('plank-laterale', 50), t('vacuum', 40)],
      ],
    },
  },
]

/** Settimana (1-8) della sessione n (1-32). */
export const weekOf = (n: number) => Math.min(BELLY_WEEKS, Math.ceil(n / SESSIONS_PER_WEEK))
export const phaseOfWeek = (week: number) => phases[Math.min(phases.length - 1, Math.floor((week - 1) / 2))]
export const sessionKind = (n: number) => weekPattern[(n - 1) % SESSIONS_PER_WEEK]

/** Obiettivo passi della settimana: da 6.000 a 9.500. */
export const stepsGoal = (week: number) => 6000 + (week - 1) * 500

export const kindInfo: Record<BellyKind, { label: string; icon: string; why: string }> = {
  brucia: { label: 'Brucia', icon: '🔥', why: 'Circuito full body sui grandi muscoli: è quello che consuma più calorie.' },
  core: { label: 'Core e postura', icon: '🧱', why: 'Rinforza addome profondo e schiena: pancia più contenuta e postura dritta.' },
}

export function bellyWorkout(n: number): Workout {
  const week = weekOf(n)
  const ph = phaseOfWeek(week)
  const { kind, variant } = sessionKind(n)
  const base = { id: `pancia-s${n}`, name: `Pancia piatta · ${kindInfo[kind].label} (sett. ${week})` }
  if (kind === 'brucia') {
    return {
      ...base,
      description: kindInfo.brucia.why,
      rounds: ph.hiit.rounds, restBetweenSteps: ph.hiit.rest, restBetweenRounds: 60,
      steps: ph.hiit.variants[variant].map((id) => t(id, ph.hiit.work)),
    }
  }
  return {
    ...base,
    description: kindInfo.core.why,
    rounds: ph.core.rounds, restBetweenSteps: ph.core.rest, restBetweenRounds: 45,
    steps: ph.core.variants[variant],
  }
}

export function parseBellyId(id: string): number | undefined {
  const m = /^pancia-s(\d+)$/.exec(id)
  const n = m ? Number(m[1]) : NaN
  return n >= 1 && n <= BELLY_SESSIONS ? n : undefined
}

export type BellyState = { done: number; walks: string[] }
export const bellyStore = createStore<BellyState>('menga.belly.v1', { done: 0, walks: [] })

/** Da chiamare a fine allenamento: avanza il programma se era la sessione successiva. */
export function markBellySession(workoutId: string) {
  const n = parseBellyId(workoutId)
  const cur = bellyStore.get()
  if (n == null || n !== cur.done + 1) return
  bellyStore.set({ ...cur, done: n })
}

export function toggleWalk(day = new Date()) {
  const k = dayKey(day)
  const cur = bellyStore.get()
  const walks = cur.walks.includes(k) ? cur.walks.filter((w) => w !== k) : [...cur.walks, k].slice(-120)
  bellyStore.set({ ...cur, walks })
}

export const resetBelly = () => bellyStore.set({ done: 0, walks: bellyStore.get().walks })
