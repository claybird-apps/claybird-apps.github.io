import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { useReducedMotion } from 'motion/react'
import { Pause, Play, Volume2 } from 'lucide-react'
import poster from '../shots/video.webp'
import preview from '../shots/preview.mp4'

const YOUTUBE = 'https://www.youtube-nocookie.com'

/** The film lasts 29 seconds. So close to its end, the sound starts it again. */
const LAST_START = 26

/**
 * Calls back when the element comes well into view and when it is mostly gone. The two limits lie apart, so a finger
 * resting at the edge does not start and stop it. Nothing changes while something fills the screen.
 */
function useInView(ref: RefObject<HTMLElement | null>, onChange: (inView: boolean) => void) {
  const latest = useRef(onChange)
  useEffect(() => {
    latest.current = onChange
  })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let share = 0
    let was = false
    const tell = () => {
      if (document.fullscreenElement) return
      const now = !document.hidden && share >= (was ? 0.3 : 0.6)
      if (now !== was) latest.current((was = now))
    }
    const observer = new IntersectionObserver((seen) => {
      share = seen[seen.length - 1].intersectionRatio
      tell()
    }, { threshold: [0, 0.3, 0.6, 1] })
    observer.observe(el)
    document.addEventListener('visibilitychange', tell)
    document.addEventListener('fullscreenchange', tell)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', tell)
      document.removeEventListener('fullscreenchange', tell)
    }
  }, [ref])
}

/** YouTube's player with sound. It waits while it is out of view, and goes on only if it was playing. */
function Player({ from, onEnd }: { from: number; onEnd: () => void }) {
  const box = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const isPlaying = useRef(true)
  const isWaiting = useRef(false)
  const send = (message: object) => frame.current?.contentWindow?.postMessage(JSON.stringify(message), YOUTUBE)

  useEffect(() => {
    frame.current?.focus({ preventScroll: true })
    const hear = (event: MessageEvent) => {
      if (event.origin !== YOUTUBE || event.source !== frame.current?.contentWindow || typeof event.data !== 'string') return
      let state: unknown
      try {
        state = JSON.parse(event.data)?.info?.playerState
      } catch {
        return
      }
      if (typeof state !== 'number') return
      // 0 ended, 1 playing, 3 loading.
      isPlaying.current = state === 1 || state === 3
      if (state === 0 && !document.fullscreenElement) onEnd()
    }
    window.addEventListener('message', hear)
    return () => window.removeEventListener('message', hear)
  }, [onEnd])

  useInView(box, (inView) => {
    if (inView && isWaiting.current) send({ event: 'command', func: 'playVideo', args: [] })
    isWaiting.current = !inView && isPlaying.current
    if (isWaiting.current) send({ event: 'command', func: 'pauseVideo', args: [] })
  })

  return (
    <div ref={box} className="size-full bg-black">
      <iframe
        ref={frame}
        src={`${YOUTUBE}/embed/Hrh02MvuuvI?autoplay=1&playsinline=1&rel=0&enablejsapi=1&start=${from}&origin=${encodeURIComponent(location.origin)}`}
        title="SMS Space video"
        onLoad={() => send({ event: 'listening', id: 1 })}
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
        // YouTube refuses to play where it is not told which site asks.
        referrerPolicy="strict-origin-when-cross-origin"
        className="block size-full border-0"
      />
    </div>
  )
}

/** Our own small copy, silent, while it is in view. The page asks nothing of YouTube until someone wants the sound. */
function Silent({ onSound }: { onSound: (at: number) => void }) {
  const film = useRef<HTMLVideoElement>(null)
  const reduced = useReducedMotion()
  const [asks] = useState(() => (navigator as { connection?: { saveData?: boolean } }).connection?.saveData === true)
  const isStill = reduced === true || asks
  const inView = useRef(false)
  const [stopped, setStopped] = useState(false)
  const [shown, setShown] = useState(false)

  const follow = (stop: boolean) => {
    const el = film.current
    if (!el || isStill) return
    if (inView.current && !stop) {
      el.muted = true
      // Refused to save battery, or out of view again before it began: the picture stays.
      el.play().catch(() => {})
    } else el.pause()
  }
  useInView(film, (now) => {
    inView.current = now
    follow(stopped)
  })

  return (
    <div className="group relative size-full">
      <video
        ref={film}
        src={isStill ? undefined : preview}
        width={1024}
        height={576}
        muted
        loop
        playsInline
        disablePictureInPicture
        disableRemotePlayback
        preload="none"
        aria-hidden
        tabIndex={-1}
        onPlaying={() => setShown(true)}
        className="block size-full object-cover"
      />
      <img src={poster} alt="" width={1280} height={720} loading="lazy" decoding="async" draggable={false} className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${shown ? 'opacity-0' : ''}`} />
      <button type="button" onClick={() => onSound(film.current?.currentTime ?? 0)} aria-label="Play the SMS Space video with sound, 30 seconds" className="absolute inset-0 cursor-pointer rounded-[21px] -outline-offset-4">
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-white p-1 text-[13px] font-semibold text-[#0b1f4b] shadow-lg transition-transform duration-200 group-hover:scale-[1.03] group-active:scale-95 md:text-[14px]">
          <span className="grid size-8 place-items-center rounded-full bg-[#1964eb] text-white">{shown ? <Volume2 className="size-4" aria-hidden /> : <Play className="ml-0.5 size-4 fill-current" aria-hidden />}</span>
          <span className={`pr-2.5 ${shown ? 'max-md:hidden' : ''}`}>{shown ? 'Sound' : '30 s'}</span>
        </span>
      </button>
      {shown && (
        <button
          type="button"
          onClick={() => {
            setStopped(!stopped)
            follow(!stopped)
          }}
          aria-label={stopped ? 'Play the silent video' : 'Pause the silent video'}
          className="absolute right-1.5 bottom-1.5 grid size-11 place-items-center rounded-full"
        >
          <span className="grid size-8 place-items-center rounded-full bg-[#0b1f4b]/70 text-white">{stopped ? <Play className="ml-0.5 size-4 fill-current" aria-hidden /> : <Pause className="size-4 fill-current" aria-hidden />}</span>
        </button>
      )}
    </div>
  )
}

export function Film({ className }: { className: string }) {
  // The second at which the sound takes over; null while the film is silent.
  const [from, setFrom] = useState<number | null>(null)
  const end = useCallback(() => setFrom(null), [])
  return (
    <div className={`relative isolate overflow-hidden rounded-[22px] border border-hairline ${className}`}>
      {from === null ? <Silent onSound={(at) => setFrom(at > LAST_START ? 0 : Math.floor(at))} /> : <Player from={from} onEnd={end} />}
    </div>
  )
}
