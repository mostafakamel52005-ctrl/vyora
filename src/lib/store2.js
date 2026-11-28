import { useCallback, useState } from 'react'

const PREFIX = 'vyora.'

export function readStore(key, init) {
  try {
    const s = localStorage.getItem(PREFIX + key)
    return s ? JSON.parse(s) : init
  } catch {
    return init
  }
}

/** localStorage-backed state. Local-device only; the cloud path comes with the server phase. */
export function useStore(key, init) {
  const [v, setV] = useState(() => readStore(key, init))
  const set = useCallback(
    (u) =>
      setV((p) => {
        const n = typeof u === 'function' ? u(p) : u
        try {
          localStorage.setItem(PREFIX + key, JSON.stringify(n))
        } catch {
          /* storage full or blocked: keep in-memory state */
        }
        return n
      }),
    [key]
  )
  return [v, set]
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
export const STORE_KEYS = ['customFoods', 'recipes', 'templates', 'sessions', 'cardio']

/** Remove all local training data (used by account deletion). */
export function clearStores() {
  for (const k of [...STORE_KEYS, 'activeWorkout', 'activeCardio']) localStorage.removeItem(PREFIX + k)
}
