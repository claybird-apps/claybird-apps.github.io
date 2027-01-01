import { motion, type MotionValue } from 'motion/react'
import { Plus } from 'lucide-react'
import { AppIcon } from './AppIcon'
import { ROADMAP_SLOT } from '../data/studio'

/**
 * An app's icon as a circle, for the round end of a pill: with the same room on the left, above and below, both share one
 * centre. The chosen one has a ring. `progress` (0 to 1) fills that ring until the next app; without it the ring is whole.
 */
export function RoundAppIcon({ id, active, progress, className = 'size-7' }: { id: string; active: boolean; progress?: MotionValue<number>; className?: string }) {
  return (
    <span className={`relative grid shrink-0 place-items-center ${className}`} aria-hidden>
      {id === ROADMAP_SLOT.id ? <Plus className="size-[54%]" /> : <AppIcon id={id} className="size-[78%] !rounded-full" />}
      <svg viewBox="0 0 28 28" className={`absolute inset-0 size-full -rotate-90 transition-opacity duration-300 ${active ? 'opacity-100' : 'opacity-0'}`} fill="none" stroke="#fff" strokeWidth="1.75" strokeLinecap="round">
        <circle cx="14" cy="14" r="13" opacity={progress ? 0.32 : 0.85} />
        {progress && active && <motion.circle cx="14" cy="14" r="13" style={{ pathLength: progress }} />}
      </svg>
    </span>
  )
}
