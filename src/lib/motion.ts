import { useSyncExternalStore } from 'react'

/** One switch for every animation on the site. Starts off when the visitor asks for reduced motion. */
let on = typeof window === 'undefined' || !window.matchMedia('(prefers-reduced-motion: reduce)').matches
const listeners = new Set<() => void>()

const subscribe = (f: () => void) => {
  listeners.add(f)
  return () => listeners.delete(f)
}

export const useMotion = () => useSyncExternalStore(subscribe, () => on, () => true)

export function toggleMotion() {
  on = !on
  listeners.forEach((f) => f())
}
