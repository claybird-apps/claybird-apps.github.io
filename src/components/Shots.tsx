import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import calm from '../shots/1-calm.webp'
import otp from '../shots/2-otp.webp'
import offline from '../shots/3-private.webp'
import spend from '../shots/4-spend.webp'
import scam from '../shots/5-scam.webp'
import day from '../shots/6-day.webp'
import languages from '../shots/7-languages.webp'
import dark from '../shots/8-dark.webp'
import { Film } from './Film'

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
          <p className="mt-2 text-[17px] text-muted md:mt-1 md:text-[14px]">SMS Space as it will look on Google Play. Every message is made up. With sound, the video plays from YouTube.</p>
        </div>
        <div className="hidden gap-2 md:flex">
          <button type="button" className={ARROW} onClick={() => move(-1)} disabled={edge.start} aria-label="Earlier pictures"><ChevronLeft className="size-5" aria-hidden /></button>
          <button type="button" className={ARROW} onClick={() => move(1)} disabled={edge.end} aria-label="More pictures"><ChevronRight className="size-5" aria-hidden /></button>
        </div>
      </div>
      {bleed && <Film className="mt-5 aspect-video w-full" />}
      <ul
        ref={track}
        onScroll={measure}
        tabIndex={0}
        aria-label="Pictures of SMS Space"
        className={`no-scrollbar mt-5 flex snap-x snap-proximity gap-3 overflow-x-auto rounded-[22px] pb-1 md:gap-4 ${bleed ? '-mx-5 scroll-px-5 rounded-none px-5' : ''}`}
      >
        {/* As tall as the pictures beside it. */}
        {!bleed && <li className="shrink-0 snap-start"><Film className="aspect-video h-[370px]" /></li>}
        {SHOTS.map((s) => (
          <li key={s.src} className="w-[62vw] max-w-[250px] shrink-0 snap-start md:w-[208px]">
            <img src={s.src} alt={s.alt} width={648} height={1152} loading="lazy" decoding="async" draggable={false} className="block aspect-[9/16] w-full rounded-[22px] border border-hairline object-cover" />
          </li>
        ))}
      </ul>
    </section>
  )
}
