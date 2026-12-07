/**
 * Presenter-only switches for the classroom demo (not part of the patient UI).
 * Kept in localStorage so they survive a reload; read with useSyncExternalStore.
 */
import { useSyncExternalStore } from 'react'

const KEY = 'rmts-demo-glove-reachable'
const listeners = new Set<() => void>()

function read(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'false'
  } catch {
    return true
  }
}
export function setGloveReachable(v: boolean) {
  try {
    localStorage.setItem(KEY, String(v))
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l())
}
export function useGloveReachable(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    read,
    () => true,
  )
}
