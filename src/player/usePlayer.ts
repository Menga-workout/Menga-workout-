import { useCallback, useEffect, useRef, useState } from 'react'
import type { Phase } from './timeline'
import { beep, vibrate } from './feedback'

/**
 * Stato del player. Il tempo residuo si calcola da un istante di fine (Date.now),
 * così il timer resta preciso anche se il browser rallenta gli intervalli.
 */
export function usePlayer(phases: Phase[], onFinish?: (durationSec: number) => void) {
  const onFinishRef = useRef(onFinish)
  useEffect(() => {
    onFinishRef.current = onFinish
  })
  const finishedRef = useRef(false)
  const [index, setIndex] = useState(0)
  const [running, setRunning] = useState(false)
  const [finished, setFinished] = useState(false)
  const [remaining, setRemaining] = useState<number>(phases[0]?.seconds ?? 0)
  const endAt = useRef<number | null>(null)
  const lastBeep = useRef<number | null>(null)
  const startedAt = useRef<number | null>(null)
  const [elapsedTotal, setElapsedTotal] = useState(0)

  const phase = phases[index] as Phase | undefined
  const timed = phase != null && phase.seconds != null

  const goTo = useCallback(
    (next: number) => {
      if (next >= phases.length) {
        if (finishedRef.current) return
        finishedRef.current = true
        setRunning(false)
        setFinished(true)
        endAt.current = null
        const elapsed = startedAt.current ? (Date.now() - startedAt.current) / 1000 : 0
        setElapsedTotal(elapsed)
        onFinishRef.current?.(elapsed)
        beep('done')
        vibrate([200, 100, 200, 100, 400])
        return
      }
      const p = phases[Math.max(0, next)]
      setIndex(Math.max(0, next))
      setRemaining(p.seconds ?? 0)
      endAt.current = p.seconds != null ? Date.now() + p.seconds * 1000 : null
      lastBeep.current = null
      if (p.type === 'work') {
        beep('go')
        vibrate(300)
      } else {
        vibrate([100, 80, 100])
      }
    },
    [phases],
  )

  // Avanzamento del timer.
  useEffect(() => {
    if (!running || !timed) return
    const id = window.setInterval(() => {
      if (endAt.current == null) return
      const left = (endAt.current - Date.now()) / 1000
      setRemaining(left)
      const whole = Math.ceil(left)
      if (whole <= 3 && whole >= 1 && lastBeep.current !== whole) {
        lastBeep.current = whole
        beep('tick')
      }
      if (left <= 0) goTo(index + 1)
    }, 100)
    return () => window.clearInterval(id)
  }, [running, timed, index, goTo])

  const toggle = () => {
    if (finished) return
    if (running) {
      if (endAt.current != null) setRemaining((endAt.current - Date.now()) / 1000)
      endAt.current = null
      setRunning(false)
    } else {
      startedAt.current ??= Date.now()
      if (timed) endAt.current = Date.now() + remaining * 1000
      setRunning(true)
    }
  }

  const next = () => goTo(index + 1)
  const prev = () => goTo(index - 1)

  return { phase, index, total: phases.length, remaining, running, finished, elapsedTotal, toggle, next, prev }
}
