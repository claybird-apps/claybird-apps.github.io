import { useRef, useSyncExternalStore } from 'react'

/**
 * Whether the query matches. While something fills the screen the answer stays as it was: a phone turned on its side
 * for a video must not swap the page, and the player with it.
 */
export function useMediaQuery(query: string): boolean {
  const last = useRef<boolean | null>(null)
  return useSyncExternalStore(
    (onChange) => {
      const list = matchMedia(query)
      list.addEventListener('change', onChange)
      document.addEventListener('fullscreenchange', onChange)
      return () => {
        list.removeEventListener('change', onChange)
        document.removeEventListener('fullscreenchange', onChange)
      }
    },
    () => {
      if (last.current === null || !document.fullscreenElement) last.current = matchMedia(query).matches
      return last.current
    },
    () => false,
  )
}
