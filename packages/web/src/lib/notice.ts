import { useSyncExternalStore } from 'react'

/** The header's message slot. `text` outlives `visible` so it's still there to read
 * while the message slides away. */
interface Notice {
  text: string
  visible: boolean
}

let current: Notice = { text: '', visible: false }
let timer: number | undefined
const listeners = new Set<() => void>()

function set(next: Notice) {
  current = next
  listeners.forEach((l) => l())
}

/**
 * Show a short message in the header, in place of the stats and weather, for `duration` ms. A
 * new message replaces the current one. Returns a function that clears this message
 * early, for when it stops being relevant; it does nothing once another has replaced it.
 */
export function showNotice(text: string, duration = 5000): () => void {
  window.clearTimeout(timer)
  const shown: Notice = { text, visible: true }
  set(shown)
  const dismiss = () => {
    if (current !== shown) return
    window.clearTimeout(timer)
    set({ text, visible: false })
  }
  timer = window.setTimeout(dismiss, duration)
  return dismiss
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useNotice(): Notice {
  return useSyncExternalStore(subscribe, () => current)
}
