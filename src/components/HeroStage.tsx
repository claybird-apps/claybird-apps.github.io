import type { ReactNode } from 'react'
import { motion, useReducedMotion, type MotionValue } from 'motion/react'
import { Copy, Fuel, Package } from 'lucide-react'
import { AndroidFrame, StudioShelf, WandrlyTrip } from './Device'
import { SmsSpaceApp } from './SmsSpaceApp'
import { SmsSpaceIcon } from './ui'
import { STUDIO_APPS, studio } from '../data/studio'
import { BUDGET, SPENT, formatInr } from '../data/demo'

const FLOAT = 'glass lumen absolute rounded-2xl border border-hairline p-3.5'

function Floating({ y, className, tone, children }: { y: MotionValue<number>; className: string; tone?: 'emerald'; children: ReactNode }) {
  const reduced = useReducedMotion()
  return (
    <motion.div style={{ y }} data-tone={tone} whileHover={reduced ? undefined : { y: -4 }} className={`${FLOAT} ${className}`}>
      {children}
    </motion.div>
  )
}

/** The four people of Wandrly's own demo trip, "Goa Coastal Run". */
export const WANDRLY_CREW = [
  { name: 'You', initial: 'Y', color: '#06603F' },
  { name: 'Meera', initial: 'M', color: '#2F6690' },
  { name: 'Aria', initial: 'A', color: '#0A8A5C' },
  { name: 'Kabir', initial: 'K', color: '#8A6A3B' },
] as const

function Avatars() {
  return (
    <span className="flex -space-x-1.5" aria-hidden>
      {WANDRLY_CREW.map((p) => (
        <span key={p.name} className="grid size-5 place-items-center rounded-full border-2 border-card text-[9px] font-bold text-white" style={{ background: p.color }}>
          {p.initial}
        </span>
      ))}
    </span>
  )
}

const LEFT = 'top-[118px] left-0 w-[220px] sm:-left-2 lg:-left-10'
/** SMS Space's screen has more on it, so its cards keep clear of the filters and the New SMS button. */
const SMS_LEFT = 'top-[372px] -left-1 w-[206px] sm:top-[250px] sm:-left-2 lg:top-[112px] lg:-left-14 xl:-left-24'
const SMS_RIGHT = 'right-0 bottom-[112px] hidden w-[196px] sm:-right-2 sm:block lg:right-2 xl:-right-14'
const RIGHT = 'right-0 bottom-[70px] w-[214px] sm:-right-2 lg:-right-10'

/** The right side of the hero for one app. Unknown ids get a plain card from STUDIO_APPS. */
function Device({ y, screen, children }: { y: MotionValue<number>; screen?: string; children: ReactNode }) {
  return (
    <motion.div style={{ y }} className="absolute top-2 left-1/2 -translate-x-1/2">
      <AndroidFrame width={292} screen={screen}>{children}</AndroidFrame>
    </motion.div>
  )
}

export function HeroStage({
  id,
  device,
  near,
  far,
}: {
  id: string
  device: MotionValue<number>
  near: MotionValue<number>
  far: MotionValue<number>
}) {
  if (id === 'sms-space') {
    return (
      <>
        <Device y={device} screen="smsapp-screen">
          <SmsSpaceApp height={512} />
        </Device>
        {/* The app's own OTP alert. */}
        <Floating y={near} className={SMS_LEFT}>
          <div className="flex items-start gap-2.5">
            <SmsSpaceIcon className="mt-0.5 size-5" />
            <div className="min-w-0 flex-1">
              <p className="text-[10.5px] text-muted-2">SMS Space · now</p>
              <p className="mt-0.5 text-[11.5px] text-ink">Acme Bank</p>
              <p className="text-[21px] leading-tight font-medium tracking-[0.04em] text-ink tabular">482 913</p>
              <p className="text-[11.5px] font-medium text-ink">To add a payee</p>
            </div>
            <span className="grid size-9 shrink-0 place-items-center self-center rounded-full bg-cobalt text-white" aria-hidden>
              <Copy className="size-4" />
            </span>
          </div>
        </Floating>
        <Floating y={far} className={SMS_RIGHT}>
          <p className="text-[11px] font-medium text-muted-2">Spent in December</p>
          <p className="mt-0.5 flex items-baseline gap-1.5">
            <span className="font-display text-[20px] leading-tight font-semibold tracking-tight text-ink tabular">{formatInr(SPENT)}</span>
            <span className="text-[11px] text-muted tabular">of {formatInr(BUDGET)}</span>
          </p>
          <div className="mt-2 h-1 rounded-full bg-canvas-3">
            <div className="h-full rounded-full bg-cobalt" style={{ width: `${(SPENT / BUDGET) * 100}%` }} />
          </div>
        </Floating>
      </>
    )
  }
  if (id === 'wandrly') {
    return (
      <>
        <Device y={device}>
          <WandrlyTrip />
        </Device>
        <Floating y={near} tone="emerald" className={LEFT}>
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-medium text-muted-2">Settle up · 4 people</p>
            <Avatars />
          </div>
          <div className="mt-1.5 flex items-end justify-between gap-2">
            <div>
              <p className="text-[11px] text-muted">You pay Meera</p>
              <p className="font-display text-[20px] leading-tight font-semibold tracking-tight text-ink tabular">₹1,169</p>
            </div>
            <span className="rounded-full bg-emerald px-2 py-0.5 text-[11px] font-semibold text-white">Pay with UPI</span>
          </div>
        </Floating>
        <Floating y={far} tone="emerald" className={`${RIGHT} flex items-center gap-3`}>
          <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-emerald text-[14px] font-bold text-white" aria-hidden>
            A
            <span className="absolute -right-0.5 -bottom-0.5 grid size-[18px] place-items-center rounded-full border-2 border-card bg-card text-emerald-text">
              <Fuel className="size-2.5" />
            </span>
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-muted-2">Convoy · live map</p>
            <p className="font-display text-[16px] leading-tight font-semibold tracking-tight text-ink">Aria · Stopped for petrol</p>
            <p className="font-mono text-[10.5px] text-muted">52 of 148 km today</p>
          </div>
        </Floating>
      </>
    )
  }
  const app = STUDIO_APPS.find((a) => a.id === id)
  if (app) {
    return (
      <Device y={device}>
        <div className="grid min-h-[480px] place-content-center gap-2 px-6 text-center">
          <p className="font-display text-2xl font-semibold tracking-tight text-ink">{app.name}</p>
          <p className="text-[13px] text-muted">{app.tagline}</p>
        </div>
      </Device>
    )
  }
  return (
    <>
      <Device y={device}>
        <StudioShelf />
      </Device>
      <Floating y={near} className={LEFT}>
        <p className="font-mono text-[10.5px] tracking-[0.08em] text-muted-2 uppercase">Studio rule</p>
        <p className="mt-1.5 text-[13.5px] leading-snug font-medium text-ink">Every app starts with one question: what does it really need from you?</p>
      </Floating>
      <Floating y={far} className={`${RIGHT} flex items-center gap-3`}>
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-indigo-soft text-indigo-text" aria-hidden>
          <Package className="size-[18px]" />
        </span>
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-muted-2">{studio.name}</p>
          <p className="text-[13px] leading-snug font-semibold text-ink">Signed builds on GitHub Releases</p>
        </div>
      </Floating>
    </>
  )
}
