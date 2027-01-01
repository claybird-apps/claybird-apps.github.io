import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight, Play } from 'lucide-react'
import calm from '../shots/1-calm.webp'
import otp from '../shots/2-otp.webp'
import offline from '../shots/3-private.webp'
import spend from '../shots/4-spend.webp'
import scam from '../shots/5-scam.webp'
import day from '../shots/6-day.webp'
import languages from '../shots/7-languages.webp'
import dark from '../shots/8-dark.webp'
import video from '../shots/video.webp'

/** The pictures SMS Space has on Google Play, in the same order. Their big words are part of the picture, so `alt` says them. */
const SHOTS = [
  { src: calm, alt: 'Your SMS, finally calm. The inbox, sorted on the phone.' },
  { src: otp, alt: 'Copy OTPs in one tap, from the alert.' },
  { src: offline, alt: 'Works offline. Stays private. An owl holds a lock above the App Lock switch.' },
  { src: spend, alt: 'See where your money goes: payment messages, added up for the month.' },
  { src: scam, alt: 'Warns you before you tap: a fake bank message and its real web address.' },
  { src: day, alt: 'Never miss a bill or a train: the week, read from messages.' },
  { src: languages, alt: 'Speaks your language: English, Hindi, Telugu, Tamil and Urdu.' },
  { src: dark, alt: 'Light by day, dark by night.' },
]

const ARROW =
  'grid size-11 place-items-center rounded-full border border-hairline-strong bg-card text-ink transition-[opacity,border-color,transform] duration-200 hover:border-ink/30 active:scale-95 disabled:pointer-events-none disabled:opacity-35'

/** Our own picture first; the player comes with a tap, so the page asks nothing of YouTube until then. */
function Video({ className }: { className: string }) {
  const [playing, setPlaying] = useState(false)
  if (playing) {
    return (
      <div className={`overflow-hidden rounded-[22px] border border-hairline bg-black ${className}`}>
        <iframe
          ref={(player) => player?.focus({ preventScroll: true })}
          src="https://www.youtube-nocookie.com/embed/Hrh02MvuuvI?autoplay=1&playsinline=1&rel=0"
          title="SMS Space video"
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          // YouTube refuses to play where it is not told which site asks.
          referrerPolicy="strict-origin-when-cross-origin"
          className="block size-full border-0"
        />
      </div>
    )
  }
  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      aria-label="Play the SMS Space video, 30 seconds"
      className={`group relative block cursor-pointer overflow-hidden rounded-[22px] border border-hairline ${className}`}
    >
      <img src={video} alt="" width={1280} height={720} loading="lazy" decoding="async" draggable={false} className="block size-full object-cover" />
      <span className="absolute bottom-3 left-3 inline-flex max-md:pr-3.5 items-center gap-2 rounded-full bg-white py-1.5 pl-1.5 md:pr-4 text-[14px] font-semibold text-[#0b1f4b] shadow-lg transition-transform duration-200 group-hover:scale-[1.03] group-active:scale-95">
        <span className="grid size-8 place-items-center rounded-full bg-[#1964eb] text-white"><Play className="ml-0.5 size-4 fill-current" aria-hidden /></span>
        <span><span className="max-md:hidden">Watch the video · </span>30 s</span>
      </span>
    </button>
  )
}

/** One row of store pictures to swipe; arrows on a wider screen. */
export function Shots({ bleed = false }: { bleed?: boolean }) {
  const track = useRef<HTMLUListElement>(null)
  const reduced = useReducedMotion()
  const [edge, setEdge] = useState({ start: true, end: false })

  const measure = useCallback(() => {
    const el = track.current
    if (el) setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 })
  }, [])
  useEffect(() => {
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [measure])

  const move = (way: 1 | -1) => track.current?.scrollBy({ left: way * track.current.clientWidth * 0.8, behavior: reduced ? 'auto' : 'smooth' })

  return (
    <section aria-labelledby="shots-title">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h3 id="shots-title" className="font-display text-[28px] leading-[1.1] font-semibold tracking-[-0.02em] text-ink md:text-[24px]">A look inside</h3>
          <p className="mt-2 text-[17px] text-muted md:mt-1 md:text-[14px]">SMS Space as it will look on Google Play. Every message is made up. The video plays from YouTube.</p>
        </div>
        <div className="hidden gap-2 md:flex">
          <button type="button" className={ARROW} onClick={() => move(-1)} disabled={edge.start} aria-label="Earlier pictures"><ChevronLeft className="size-5" aria-hidden /></button>
          <button type="button" className={ARROW} onClick={() => move(1)} disabled={edge.end} aria-label="More pictures"><ChevronRight className="size-5" aria-hidden /></button>
        </div>
      </div>
      {bleed && <Video className="mt-5 aspect-video w-full" />}
      <ul
        ref={track}
        onScroll={measure}
        tabIndex={0}
        aria-label="Pictures of SMS Space"
        className={`no-scrollbar mt-5 flex snap-x snap-proximity gap-3 overflow-x-auto rounded-[22px] pb-1 md:gap-4 ${bleed ? '-mx-5 scroll-px-5 rounded-none px-5' : ''}`}
      >
        {/* As tall as the pictures beside it. */}
        {!bleed && <li className="shrink-0 snap-start"><Video className="aspect-video h-[370px]" /></li>}
        {SHOTS.map((s) => (
          <li key={s.src} className="w-[62vw] max-w-[250px] shrink-0 snap-start md:w-[208px]">
            <img src={s.src} alt={s.alt} width={648} height={1152} loading="lazy" decoding="async" draggable={false} className="block aspect-[9/16] w-full rounded-[22px] border border-hairline object-cover" />
          </li>
        ))}
      </ul>
    </section>
  )
}
