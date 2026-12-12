import { useSyncExternalStore } from 'react'

/** Piccolo store salvato nel localStorage, condiviso tra i componenti. */
export function createStore<T>(key: string, initial: T) {
  const listeners = new Set<() => void>()
  let cache: T | undefined

  const get = (): T => {
    if (cache !== undefined) return cache
    try {
      const raw = localStorage.getItem(key)
      cache = raw == null ? initial : (JSON.parse(raw) as T)
    } catch {
      cache = initial
    }
    return cache
  }
  const set = (value: T) => {
    cache = value
    localStorage.setItem(key, JSON.stringify(value))
    listeners.forEach((l) => l())
  }
  const subscribe = (l: () => void) => {
    listeners.add(l)
    return () => { listeners.delete(l) }
  }
  const use = () => useSyncExternalStore(subscribe, get)

  return { key, get, set, use }
}
