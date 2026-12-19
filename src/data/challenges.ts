import { createStore } from './storage'
import type { Level, Workout, WorkoutStep } from './types'

export type ChallengeCategory = 'dimagrire' | 'petto' | 'braccia' | 'addome' | 'gambe' | 'schiena' | 'full-body'

export const categoryInfo: Record<ChallengeCategory, { label: string; icon: string; color: string }> = {
  dimagrire: { label: 'Perdere peso', icon: '🔥', color: 'linear-gradient(135deg, #ff3a5f, #9b1f3c)' },
  petto: { label: 'Pettorali', icon: '💪', color: 'linear-gradient(135deg, #ff5f3a, #8f2a14)' },
  braccia: { label: 'Braccia e spalle', icon: '🦾', color: 'linear-gradient(135deg, #f0a12b, #a35d10)' },
  addome: { label: 'Addome', icon: '🧱', color: 'linear-gradient(135deg, #ff5f3a, #b8371f)' },
  gambe: { label: 'Gambe e glutei', icon: '🦵', color: 'linear-gradient(135deg, #ff8a3d, #c4552a)' },
  schiena: { label: 'Schiena e postura', icon: '🧍', color: 'linear-gradient(135deg, #2f8f83, #1b4d47)' },
  'full-body': { label: 'Full body', icon: '⚡', color: 'linear-gradient(135deg, #3b4a6b, #22293a)' },
}
export const categoryOrder = Object.keys(categoryInfo) as ChallengeCategory[]

/** Valore che cresce in modo lineare dal primo all'ultimo giorno. */
type Ramp = [start: number, end: number]

/**
 * Come si costruisce l'allenamento di ogni giorno.
 * - `time`: tutti gli esercizi a tempo (stile circuito/HIIT).
 * - `reps`: esercizi a ripetizioni; quelli isometrici (plank ecc.) restano a tempo.
 */
export type ChallengeStyle = {
  mode: 'time' | 'reps'
  /** Secondi di lavoro (mode time) o ripetizioni (mode reps). */
  work: Ramp
  /** Secondi per gli esercizi isometrici in modalità reps. */
  hold?: Ramp
  rest: Ramp
  rounds: Ramp
  exercises: Ramp
  restBetweenRounds: number
}

export type Challenge = {
  id: string
  category: ChallengeCategory
  days: number
  level: Level
  title: string
  description: string
  /** Cosa ottieni: 2-3 punti brevi mostrati nel dettaglio. */
  benefits: string[]
  /** Esercizi a rotazione. */
  pool: string[]
  /** Se presente, sostituisce `pool` nella seconda metà della sfida (esercizi più difficili). */
  laterPool?: string[]
  style: ChallengeStyle
}

/** Esercizi che si tengono in posizione: si fanno sempre a tempo. */
const HOLDS = new Set(['plank', 'plank-laterale', 'wall-sit', 'hollow-hold'])

const circuit = (work: Ramp, rest: Ramp, rounds: Ramp, exercises: Ramp = [5, 7]): ChallengeStyle =>
  ({ mode: 'time', work, rest, rounds, exercises, restBetweenRounds: 45 })
const strength = (work: Ramp, rounds: Ramp, exercises: Ramp = [4, 6]): ChallengeStyle =>
  ({ mode: 'reps', work, hold: [20, 45], rest: [30, 25], rounds, exercises, restBetweenRounds: 60 })

export const challenges: Challenge[] = [
  // --- Perdere peso ---
  {
    id: 'brucia-grassi-30', category: 'dimagrire', days: 30, level: 'intermedio',
    title: 'Brucia grassi 30',
    description: 'Un mese di circuiti HIIT: lavori di più e recuperi di meno ogni settimana.',
    benefits: ['Più calorie bruciate', 'Fiato e resistenza', 'Abbinalo a un’alimentazione equilibrata'],
    pool: ['jumping-jack', 'high-knees', 'squat', 'mountain-climber', 'skater', 'burpees', 'butt-kicks', 'jump-squat', 'plank-shoulder-tap'],
    style: circuit([30, 45], [20, 10], [3, 4], [6, 7]),
  },
  {
    id: 'dimagrire-soft-21', category: 'dimagrire', days: 21, level: 'principiante',
    title: 'Dimagrire soft',
    description: 'Cardio senza salti, adatto a chi parte da zero o abita al piano di sopra.',
    benefits: ['Nessun salto, ginocchia al sicuro', 'Si muove tutto il corpo', 'Abitudine quotidiana'],
    pool: ['corsa-sul-posto', 'squat', 'butt-kicks', 'affondi-indietro', 'sumo-squat', 'ponte-glutei', 'calf-raise', 'plank'],
    style: circuit([25, 40], [20, 15], [2, 3]),
  },
  // --- Pettorali ---
  {
    id: 'pettorali-30', category: 'petto', days: 30, level: 'intermedio',
    title: 'Pettorali scolpiti',
    description: 'Piegamenti in tutte le varianti, con ripetizioni che salgono ogni giorno.',
    benefits: ['Petto più pieno', 'Spalle e tricipiti più forti', 'Da 8 a 18 push-up per serie'],
    pool: ['push-up', 'push-up-larghi', 'dip-sedia', 'push-up-ginocchia', 'plank-shoulder-tap', 'push-up'],
    style: strength([8, 18], [3, 4]),
  },
  {
    id: 'primo-push-up-14', category: 'petto', days: 14, level: 'principiante',
    title: 'Il tuo primo push-up',
    description: 'Parti dalle ginocchia e in due settimane arrivi al piegamento completo.',
    benefits: ['Tecnica corretta', 'Forza di base per il petto', 'Core più stabile'],
    pool: ['push-up-ginocchia', 'plank', 'push-up-ginocchia', 'y-t-raise', 'plank-shoulder-tap'],
    laterPool: ['push-up', 'plank', 'push-up-ginocchia', 'y-t-raise', 'push-up'],
    style: strength([6, 12], [2, 3], [3, 5]),
  },
  // --- Braccia e spalle ---
  {
    id: 'braccia-21', category: 'braccia', days: 21, level: 'intermedio',
    title: 'Braccia toniche',
    description: 'Tricipiti e spalle con dip, pike push-up e piegamenti.',
    benefits: ['Braccia più definite', 'Spalle più larghe', 'Solo una sedia'],
    pool: ['dip-sedia', 'pike-push-up', 'push-up', 'plank-shoulder-tap', 'y-t-raise', 'push-up-ginocchia'],
    style: strength([8, 16], [3, 4]),
  },
  // --- Addome ---
  {
    id: 'addome-14', category: 'addome', days: 14, level: 'intermedio',
    title: 'Addome d’acciaio',
    description: 'Due settimane di core, ogni giorno un po’ più intenso.',
    benefits: ['Addome più compatto', 'Schiena protetta', 'Meno di 15 minuti al giorno'],
    pool: ['crunch', 'dead-bug', 'bicycle-crunch', 'plank', 'leg-raise', 'russian-twist', 'mountain-climber', 'hollow-hold'],
    style: circuit([25, 50], [15, 15], [2, 3]),
  },
  {
    id: 'plank-30', category: 'addome', days: 30, level: 'principiante',
    title: 'Sfida plank',
    description: 'Pochi esercizi tenuti sempre più a lungo: da 20 secondi a oltre un minuto.',
    benefits: ['Core solidissimo', 'Postura migliore', '5-10 minuti al giorno'],
    pool: ['plank', 'plank-laterale', 'dead-bug', 'hollow-hold'],
    style: circuit([20, 75], [20, 20], [2, 2], [3, 4]),
  },
  // --- Gambe e glutei ---
  {
    id: 'gambe-21', category: 'gambe', days: 21, level: 'principiante',
    title: 'Gambe e glutei',
    description: 'Tre settimane per gambe più forti e glutei tonici.',
    benefits: ['Glutei più tonici', 'Gambe più forti', 'Niente attrezzi'],
    pool: ['squat', 'affondi-indietro', 'ponte-glutei', 'sumo-squat', 'wall-sit', 'donkey-kick', 'calf-raise', 'jump-squat'],
    style: circuit([25, 50], [15, 15], [2, 3]),
  },
  {
    id: 'glutei-28', category: 'gambe', days: 28, level: 'intermedio',
    title: 'Glutei top',
    description: 'Ripetizioni mirate per glutei e cosce, con carico che cresce ogni settimana.',
    benefits: ['Glutei più alti e sodi', 'Cosce toniche', 'Da 12 a 25 ripetizioni'],
    pool: ['ponte-glutei', 'sumo-squat', 'donkey-kick', 'affondi', 'wall-sit', 'squat', 'jump-squat'],
    style: strength([12, 25], [3, 4]),
  },
  // --- Schiena e postura ---
  {
    id: 'postura-14', category: 'schiena', days: 14, level: 'principiante',
    title: 'Schiena dritta',
    description: 'Per chi sta tanto seduto: rinforza schiena e core e apri le spalle.',
    benefits: ['Meno mal di schiena', 'Spalle aperte', 'Esercizi a terra, delicati'],
    pool: ['superman', 'y-t-raise', 'dead-bug', 'ponte-glutei', 'plank', 'plank-laterale'],
    style: circuit([25, 40], [20, 15], [2, 3]),
  },
  // --- Full body ---
  {
    id: 'full-body-28', category: 'full-body', days: 28, level: 'principiante',
    title: 'Full body 28',
    description: 'Un mese per rimetterti in forma con tutto il corpo.',
    benefits: ['Tutti i muscoli in un mese', 'Più energia', 'Base per le altre sfide'],
    pool: ['jumping-jack', 'squat', 'push-up-ginocchia', 'affondi', 'plank', 'ponte-glutei', 'mountain-climber', 'superman', 'skater', 'push-up'],
    style: circuit([25, 50], [15, 15], [2, 3]),
  },
]

export const challengeById = (id: string | undefined) => challenges.find((c) => c.id === id)
export const challengeColor = (c: Challenge) => categoryInfo[c.category].color
export const challengeSubtitle = (c: Challenge) => `${c.days} giorni · ${categoryInfo[c.category].label}`

/** Ogni 4° giorno è di riposo. */
export const isRestDay = (day: number) => day % 4 === 0

const ramp = ([a, b]: Ramp, progress: number) => Math.round(a + (b - a) * progress)

export function challengeWorkout(c: Challenge, day: number): Workout {
  const progress = (day - 1) / Math.max(1, c.days - 1)
  const s = c.style
  const count = ramp(s.exercises, progress)
  const work = ramp(s.work, progress)
  const pool = c.laterPool && progress >= 0.5 ? c.laterPool : c.pool
  const steps: WorkoutStep[] = Array.from({ length: count }, (_, i) => {
    const exerciseId = pool[(i + day) % pool.length]
    if (s.mode === 'time') return { exerciseId, kind: 'time', seconds: work }
    if (HOLDS.has(exerciseId)) return { exerciseId, kind: 'time', seconds: ramp(s.hold ?? [20, 45], progress) }
    return { exerciseId, kind: 'reps', reps: work }
  })
  return {
    id: `sfida-${c.id}-g${day}`,
    name: `${c.title} · giorno ${day}`,
    rounds: ramp(s.rounds, progress),
    restBetweenSteps: ramp(s.rest, progress),
    restBetweenRounds: s.restBetweenRounds,
    steps,
  }
}

/** Giorni completati per sfida. */
export const challengeProgress = createStore<Record<string, number>>('menga.challenges.v1', {})

export function parseChallengeWorkoutId(id: string): { challenge: Challenge; day: number } | undefined {
  const m = /^sfida-(.+)-g(\d+)$/.exec(id)
  const challenge = m ? challengeById(m[1]) : undefined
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

/** In corso prima, poi da iniziare, poi completate. */
export function sortByProgress(list: Challenge[], progress: Record<string, number>) {
  const rank = (c: Challenge) => {
    const d = progress[c.id] ?? 0
    return d >= c.days ? 2 : d > 0 ? 0 : 1
  }
  return [...list].sort((a, b) => rank(a) - rank(b))
}
