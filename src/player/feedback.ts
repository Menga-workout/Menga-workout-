// Segnali per il cambio fase: beep con Web Audio e vibrazione dove supportata.
import { settingsStore } from '../data/settings'

let ctx: AudioContext | null = null

/** Va chiamata dopo un tocco dell'utente: i browser bloccano l'audio senza interazione. */
export function unlockAudio() {
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
}

export function beep(kind: 'tick' | 'go' | 'done' = 'tick') {
  if (!ctx || !settingsStore.get().sound) return
  const freq = kind === 'tick' ? 660 : kind === 'go' ? 990 : 523
  const duration = kind === 'tick' ? 0.12 : 0.35
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.value = freq
  gain.gain.setValueAtTime(0.25, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
  osc.connect(gain).connect(ctx.destination)
  osc.start()
  osc.stop(ctx.currentTime + duration)
}

export function vibrate(pattern: number | number[]) {
  if (settingsStore.get().vibration && 'vibrate' in navigator) navigator.vibrate(pattern)
}
