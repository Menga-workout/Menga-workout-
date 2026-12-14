// Schede palestra: generazione dal tipo di obiettivo, sovraccarico progressivo
// e rotazione degli esercizi a ogni ciclo. Tutto resta nel localStorage.
import { createStore } from '../data/storage'
import {
  allGymMuscles, gymExercises, gymMuscleLabels, lowerMuscles, patternForMuscle, upperMuscles, variantsOf,
  type GymMuscle, type Pattern,
} from './exercises'

export type Area = 'fullbody' | 'superiore' | 'inferiore'
export type Goal = 'massa' | 'forza' | 'dimagrimento' | 'tonificazione'
export type GymLevel = 'principiante' | 'intermedio' | 'avanzato'

export const areaLabels: Record<Area, string> = { fullbody: 'Full body', superiore: 'Parte superiore', inferiore: 'Parte inferiore' }
export const areaIcons: Record<Area, string> = { fullbody: '🧍', superiore: '💪', inferiore: '🦵' }
export const goalLabels: Record<Goal, string> = { massa: 'Massa', forza: 'Forza', dimagrimento: 'Dimagrimento', tonificazione: 'Tonificazione' }
export const goalIcons: Record<Goal, string> = { massa: '🍗', forza: '🏋️', dimagrimento: '🔥', tonificazione: '✨' }
export const goalHints: Record<Goal, string> = {
  massa: '6–12 ripetizioni, recuperi medi',
  forza: 'Carichi alti, 3–5 ripetizioni sui base',
  dimagrimento: 'Ripetizioni alte, recuperi brevi e cardio finale',
  tonificazione: '10–15 ripetizioni, ritmo costante',
}
export const gymLevelLabels: Record<GymLevel, string> = { principiante: 'Principiante', intermedio: 'Intermedio', avanzato: 'Avanzato' }

export type PlanItem = {
  exerciseId: string
  pattern: Pattern
  sets: number
  repMin: number
  repMax: number
  restSec: number
  /** Esercizio aggiunto per richiamare un muscolo rimasto indietro. */
  boost?: GymMuscle
}
export type GymDay = { name: string; items: PlanItem[]; finisher?: string }
export type GymPlan = {
  id: string
  area: Area
  goal: Goal
  level: GymLevel
  daysPerWeek: number
  cycle: number
  sessionsInCycle: number
  nextDay: number
  createdAt: string
  days: GymDay[]
  /** Cosa è cambiato all'ultimo cambio di ciclo, da mostrare all'utente. */
  changes?: string[]
}

export type SetLog = { kg: number; reps: number; done: boolean }
export type ExerciseLog = { exerciseId: string; sets: SetLog[]; repMin: number; repMax: number; restSec: number; planned: number }
export type GymSession = {
  id: string
  planId: string
  dayName: string
  startedAt: string
  finishedAt: string
  exercises: ExerciseLog[]
  changes: string[]
}
export type GymDraft = { planId: string; dayIndex: number; startedAt: string; exercises: ExerciseLog[] }
/** Stato di progressione per esercizio: carico e ripetizioni da puntare la prossima volta. */
export type Progress = Record<string, { kg: number; reps: number; stalls: number }>

export const gymPlanStore = createStore<GymPlan | null>('menga.gym.plan.v1', null)
export const gymSessionsStore = createStore<GymSession[]>('menga.gym.sessions.v1', [])
export const gymProgressStore = createStore<Progress>('menga.gym.progress.v1', {})
export const gymDraftStore = createStore<GymDraft | null>('menga.gym.draft.v1', null)

/** Settimane per ciclo: poi gli esercizi ruotano. */
export const CYCLE_WEEKS = 4

type Template = { name: string; slots: Pattern[] }
const templates: Record<Area, Template[]> = {
  fullbody: [
    { name: 'Full body A', slots: ['squat', 'spinta-orizz', 'rematore', 'spinta-vert', 'femorali', 'core'] },
    { name: 'Full body B', slots: ['hinge', 'trazione-vert', 'spinta-incl', 'affondo', 'alzate-lat', 'tricipiti'] },
    { name: 'Full body C', slots: ['squat', 'rematore', 'spinta-vert', 'glutei', 'bicipiti', 'polpacci'] },
  ],
  superiore: [
    { name: 'Spinta', slots: ['spinta-orizz', 'spinta-incl', 'spinta-vert', 'alzate-lat', 'tricipiti', 'squat'] },
    { name: 'Tirata', slots: ['trazione-vert', 'rematore', 'deltoide-post', 'bicipiti', 'core', 'hinge'] },
    { name: 'Upper completo', slots: ['spinta-incl', 'rematore', 'spinta-vert', 'trazione-vert', 'bicipiti', 'tricipiti'] },
  ],
  inferiore: [
    { name: 'Quadricipiti', slots: ['squat', 'affondo', 'quad', 'polpacci', 'core', 'spinta-orizz'] },
    { name: 'Catena posteriore', slots: ['hinge', 'glutei', 'femorali', 'polpacci', 'core', 'trazione-vert'] },
    { name: 'Gambe completo', slots: ['squat', 'hinge', 'affondo', 'femorali', 'glutei', 'spinta-vert'] },
  ],
}

type Scheme = { sets: number; repMin: number; repMax: number; restSec: number }
const schemes: Record<Goal, { compound: Scheme; isolation: Scheme }> = {
  massa: { compound: { sets: 4, repMin: 6, repMax: 10, restSec: 120 }, isolation: { sets: 3, repMin: 10, repMax: 12, restSec: 75 } },
  forza: { compound: { sets: 5, repMin: 3, repMax: 5, restSec: 180 }, isolation: { sets: 3, repMin: 8, repMax: 10, restSec: 90 } },
  dimagrimento: { compound: { sets: 3, repMin: 10, repMax: 12, restSec: 45 }, isolation: { sets: 3, repMin: 12, repMax: 15, restSec: 30 } },
  tonificazione: { compound: { sets: 3, repMin: 8, repMax: 12, restSec: 60 }, isolation: { sets: 3, repMin: 12, repMax: 15, restSec: 45 } },
}

export const targetMuscles = (area: Area): GymMuscle[] =>
  area === 'fullbody' ? allGymMuscles : area === 'superiore' ? [...upperMuscles, 'addome'] : [...lowerMuscles, 'addome']

function itemFor(exerciseId: string, goal: Goal, level: GymLevel, boost?: GymMuscle): PlanItem {
  const e = gymExercises[exerciseId]
  const s = e.compound ? schemes[goal].compound : schemes[goal].isolation
  let sets = s.sets
  if (level === 'principiante') sets = Math.max(2, sets - 1)
  if (level === 'avanzato' && e.compound) sets += 1
  if (boost) sets = Math.min(sets, 3)
  return { exerciseId, pattern: e.pattern, sets, repMin: s.repMin, repMax: s.repMax, restSec: s.restSec, boost }
}

/** Variante dello schema per quel giorno e ciclo; per la forza i due esercizi base restano fissi. */
function pickVariant(p: Pattern, dayIndex: number, cycle: number, keep: boolean): string {
  const v = variantsOf(p)
  return v[(dayIndex + (keep ? 0 : cycle)) % v.length].id
}

/** Serie settimanali per muscolo: 1 per il muscolo principale, 0,5 per i secondari. */
export function volumeOf(items: { exerciseId: string; sets: number }[]): Record<GymMuscle, number> {
  const vol = Object.fromEntries(allGymMuscles.map((m) => [m, 0])) as Record<GymMuscle, number>
  for (const { exerciseId, sets } of items) {
    const e = gymExercises[exerciseId]
    if (!e) continue
    vol[e.primary] += sets
    e.secondary.forEach((m) => { vol[m] += sets / 2 })
  }
  return vol
}

export function planVolume(days: GymDay[]) {
  return volumeOf(days.flatMap((d) => d.items))
}

export function loggedVolume(sessions: GymSession[], since: Date) {
  return volumeOf(sessions
    .filter((s) => new Date(s.finishedAt) >= since)
    .flatMap((s) => s.exercises.map((e) => ({ exerciseId: e.exerciseId, sets: e.sets.filter((x) => x.done).length }))))
}

/** Il muscolo dell'area con meno volume: riceve un esercizio di richiamo nel nuovo ciclo. */
function weakestMuscle(area: Area, vol: Record<GymMuscle, number>): GymMuscle {
  return targetMuscles(area).reduce((a, b) => (vol[b] < vol[a] ? b : a))
}

export function buildDays(area: Area, goal: Goal, level: GymLevel, daysPerWeek: number, cycle: number, history: GymSession[] = []): GymDay[] {
  const tpl = templates[area]
  const days: GymDay[] = Array.from({ length: daysPerWeek }, (_, i) => {
    const t = tpl[i % tpl.length]
    const slots = level === 'principiante' ? t.slots.slice(0, 5) : t.slots
    const items = slots.map((p, j) => itemFor(pickVariant(p, i, cycle, goal === 'forza' && j < 2), goal, level))
    const letter = String.fromCharCode(65 + i)
    return {
      name: `Giorno ${letter} · ${t.name}`,
      items,
      finisher: goal === 'dimagrimento' ? '15 min di cardio a ritmo sostenuto (cyclette, vogatore o tapis roulant)' : undefined,
    }
  })

  // Richiamo: guardo cosa è stato allenato davvero nell'ultimo ciclo (o, se non c'è storico,
  // il volume previsto dalla scheda) e aggiungo un esercizio per il muscolo più indietro.
  const since = new Date(Date.now() - CYCLE_WEEKS * 7 * 86_400_000)
  const recent = history.filter((s) => new Date(s.finishedAt) >= since)
  const vol = recent.length > 0 ? loggedVolume(recent, since) : planVolume(days)
  const weak = weakestMuscle(area, vol)
  const pattern = patternForMuscle[weak]
  const used = new Set(days.flatMap((d) => d.items.map((x) => x.exerciseId)))
  const variant = variantsOf(pattern).find((e) => !used.has(e.id)) ?? variantsOf(pattern)[cycle % variantsOf(pattern).length]
  const target = days.reduce((best, d, i) => (d.items.length < days[best].items.length ? i : best), days.length - 1)
  if (!days[target].items.some((x) => x.exerciseId === variant.id)) {
    days[target].items.push(itemFor(variant.id, goal, level, weak))
  }
  return days
}

export function createPlan(area: Area, goal: Goal, level: GymLevel, daysPerWeek: number): GymPlan {
  return {
    id: 'g-' + Date.now().toString(36),
    area, goal, level, daysPerWeek,
    cycle: 1, sessionsInCycle: 0, nextDay: 0,
    createdAt: new Date().toISOString(),
    days: buildDays(area, goal, level, daysPerWeek, 1, gymSessionsStore.get()),
  }
}

export const planTitle = (p: GymPlan) => `${goalLabels[p.goal]} · ${areaLabels[p.area]}`
export const sessionsPerCycle = (p: GymPlan) => p.daysPerWeek * CYCLE_WEEKS

/** Passa al ciclo successivo: ruota le varianti e ricalcola il richiamo. Ritorna le modifiche. */
export function nextCycle(p: GymPlan): GymPlan {
  const cycle = p.cycle + 1
  const days = buildDays(p.area, p.goal, p.level, p.daysPerWeek, cycle, gymSessionsStore.get())
  const changes: string[] = []
  days.forEach((d, i) => {
    const before = new Set(p.days[i]?.items.map((x) => x.exerciseId) ?? [])
    d.items.filter((x) => !before.has(x.exerciseId)).forEach((x) => {
      const name = gymExercises[x.exerciseId].name
      changes.push(x.boost ? `${name} (richiamo ${gymMuscleLabels[x.boost].toLowerCase()})` : name)
    })
  })
  return { ...p, cycle, days, sessionsInCycle: 0, nextDay: 0, changes: [...new Set(changes)] }
}

/** Sostituisce un esercizio con un'altra variante dello stesso schema, non già presente nel giorno. */
export function swapItem(p: GymPlan, dayIndex: number, itemIndex: number): GymPlan {
  const day = p.days[dayIndex]
  const item = day.items[itemIndex]
  const variants = variantsOf(item.pattern)
  const inDay = new Set(day.items.map((x) => x.exerciseId))
  const start = variants.findIndex((v) => v.id === item.exerciseId)
  for (let k = 1; k < variants.length; k++) {
    const v = variants[(start + k) % variants.length]
    if (!inDay.has(v.id)) {
      const fresh = itemFor(v.id, p.goal, p.level, item.boost)
      const items = day.items.map((x, j) => (j === itemIndex ? { ...fresh, sets: x.sets } : x))
      return { ...p, days: p.days.map((d, i) => (i === dayIndex ? { ...d, items } : d)) }
    }
  }
  return p
}

export function startDraft(p: GymPlan, dayIndex: number): GymDraft {
  const progress = gymProgressStore.get()
  return {
    planId: p.id,
    dayIndex,
    startedAt: new Date().toISOString(),
    exercises: p.days[dayIndex].items.map((it) => {
      const pr = progress[it.exerciseId]
      // A corpo libero le ripetizioni possono superare il massimo: è lì che si progredisce.
      const max = gymExercises[it.exerciseId]?.step === 0 ? Infinity : it.repMax
      const reps = Math.min(max, Math.max(it.repMin, pr?.reps ?? it.repMin))
      return {
        exerciseId: it.exerciseId, repMin: it.repMin, repMax: it.repMax, restSec: it.restSec, planned: it.sets,
        sets: Array.from({ length: it.sets }, () => ({ kg: pr?.kg ?? 0, reps, done: false })),
      }
    }),
  }
}

const roundTo = (x: number, step: number) => Math.round(x / step) * step
const fmtKg = (n: number) => n.toLocaleString('it-IT', { maximumFractionDigits: 1 })

/**
 * Doppia progressione: quando tutte le serie arrivano al massimo delle ripetizioni
 * si aumenta il carico e si riparte dal minimo; altrimenti si punta a +1 ripetizione.
 * Tre sedute di fila senza miglioramenti fanno scaricare del 10%.
 */
export function progressAfter(log: ExerciseLog, prev: Progress[string] | undefined): { next: Progress[string]; note?: string } | null {
  const done = log.sets.filter((s) => s.done && s.reps > 0)
  if (done.length === 0) return null
  const e = gymExercises[log.exerciseId]
  const kg = Math.max(...done.map((s) => s.kg))
  const minReps = Math.min(...done.map((s) => s.reps))
  const target = prev?.reps ?? log.repMin
  const allSets = done.length >= log.planned
  const name = e?.name ?? log.exerciseId
  const step = e?.step ?? 0

  if (allSets && minReps >= log.repMax) {
    if (step > 0 && kg > 0) {
      const nk = kg + step
      return { next: { kg: nk, reps: log.repMin, stalls: 0 }, note: `${name}: +${fmtKg(step)} kg → ${fmtKg(nk)} kg` }
    }
    if (step > 0) return { next: { kg, reps: log.repMax, stalls: 0 }, note: `${name}: segna i kg usati, così il carico sale da solo` }
    return { next: { kg, reps: minReps + 1, stalls: 0 }, note: `${name}: prova ${minReps + 1} ripetizioni (o aggiungi zavorra)` }
  }
  if (allSets && minReps >= target) {
    const nr = Math.min(log.repMax, minReps + 1)
    return { next: { kg, reps: nr, stalls: 0 }, note: nr > target ? `${name}: punta a ${nr} ripetizioni` : undefined }
  }
  const stalls = (prev?.stalls ?? 0) + 1
  if (stalls >= 3 && step > 0 && kg > 0) {
    const nk = Math.max(step, roundTo(kg * 0.9, step))
    return { next: { kg: nk, reps: log.repMin, stalls: 0 }, note: `${name}: scarico a ${fmtKg(nk)} kg per ripartire` }
  }
  return { next: { kg, reps: target, stalls } }
}

/** Salva la seduta, aggiorna carichi e ripetizioni, e fa avanzare la scheda. */
export function finishDraft(d: GymDraft, p: GymPlan): GymSession {
  const progress = { ...gymProgressStore.get() }
  const changes: string[] = []
  for (const log of d.exercises) {
    const r = progressAfter(log, progress[log.exerciseId])
    if (!r) continue
    progress[log.exerciseId] = r.next
    if (r.note) changes.push(r.note)
  }
  gymProgressStore.set(progress)

  let plan: GymPlan = { ...p, sessionsInCycle: p.sessionsInCycle + 1, nextDay: (d.dayIndex + 1) % p.days.length, changes: undefined }
  const sessions = gymSessionsStore.get()
  const session: GymSession = {
    id: 'gs-' + Date.now().toString(36),
    planId: p.id,
    dayName: p.days[d.dayIndex]?.name ?? 'Palestra',
    startedAt: d.startedAt,
    finishedAt: new Date().toISOString(),
    exercises: d.exercises.filter((e) => e.sets.some((s) => s.done)),
    changes,
  }
  gymSessionsStore.set([session, ...sessions])
  if (plan.sessionsInCycle >= sessionsPerCycle(plan)) {
    plan = nextCycle(plan)
    changes.push(`Nuovo ciclo ${plan.cycle}: esercizi ruotati`)
    gymSessionsStore.set([{ ...session, changes: [...changes] }, ...sessions])
  }
  gymPlanStore.set(plan)
  gymDraftStore.set(null)
  return gymSessionsStore.get()[0]
}

/** Ultima volta che l'esercizio è stato fatto, per mostrarlo durante la seduta. */
export function lastLog(exerciseId: string, sessions: GymSession[]) {
  for (const s of sessions) {
    const e = s.exercises.find((x) => x.exerciseId === exerciseId)
    if (e) return { when: s.finishedAt, sets: e.sets.filter((x) => x.done) }
  }
  return undefined
}

export const formatSets = (sets: SetLog[]) =>
  sets.map((s) => (s.kg > 0 ? `${fmtKg(s.kg)} kg × ${s.reps}` : `${s.reps} rip.`)).join(' · ')

export { fmtKg }
