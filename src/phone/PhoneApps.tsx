import { useId, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowRight, ArrowUpRight, Check, Globe, KeyRound, Layers, MessageSquareText, PersonStanding, ReceiptText, ShieldAlert, Tag, User, Wallet, X, type LucideIcon } from 'lucide-react'
import { AppIcon } from '../components/AppIcon'
import { RoundAppIcon } from '../components/RoundAppIcon'
import { FLOW } from '../components/Apps'
import { PaymentsPage } from '../components/PaymentsPage'
import { Shots } from '../components/Shots'
import { FinancePage, MessageCard } from '../components/SmsSpaceApp'
import { inboxMessages, serviceMessages, type DemoMessage } from '../data/demo'
import { APP_IDS, ROADMAP_SLOT, apps, privacy, studio, type AppId } from '../data/studio'
import { useAppTab } from '../lib/appTab'
import { cardTap } from '../lib/cardTap'
import { copyText } from '../lib/clipboard'
import { EASE } from '../lib/motion'
import type { SheetId } from '../lib/sheets'
import { useToast } from '../lib/toast'
import { AiPlanner, ConvoyBoard, SettleUp, TripDays } from '../sheets/wandrly/demos'

/** One feature: words first, then something to try at full width, then the way to the whole story. */
function Feature({ title, body, more, onMore, children }: { title: string; body: string; more: string; onMore: () => void; children: ReactNode }) {
  return (
    <article className="pt-14">
      <h3 className="font-display text-[28px] leading-[1.1] font-semibold tracking-[-0.02em] text-balance text-ink">{title}</h3>
      <p className="mt-2.5 text-[17px] leading-relaxed text-pretty text-muted">{body}</p>
      <div className="mt-6 cursor-pointer" onClick={cardTap(onMore)}>{children}</div>
      <button type="button" onClick={onMore} className="mt-3 flex min-h-[52px] w-full items-center justify-between rounded-full bg-canvas-2 pr-4 pl-5 text-[16px] font-semibold text-ink active:bg-canvas-3">
        {more}
        <ArrowRight className="size-5" aria-hidden />
      </button>
    </article>
  )
}

const SORTED: { kind: string; icon: LucideIcon; message: DemoMessage }[] = [
  { kind: 'People', icon: User, message: inboxMessages[0] },
  { kind: 'OTP', icon: KeyRound, message: inboxMessages[1] },
  { kind: 'Money', icon: Wallet, message: inboxMessages[2] },
  { kind: 'Bills', icon: ReceiptText, message: serviceMessages[0] },
  { kind: 'Offers', icon: Tag, message: inboxMessages[4] },
]

/** Five kinds under the thumb; the message above changes with the one you tap. */
function Sorter() {
  const [at, setAt] = useState(1)
  const toast = useToast()
  const reduced = useReducedMotion()
  const pill = useId()
  const copy = async (code: string) => {
    const ok = await copyText(code)
    toast(ok ? 'OTP copied. Never share it with anyone.' : `The code is ${code}. In the app it copies in one tap.`, ok ? 'success' : 'info')
  }
  return (
    <div className="stage overflow-hidden rounded-[28px] border border-hairline p-3">
      <ul className="smsapp message-large grid min-h-[128px] content-center !bg-transparent px-1" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={at} initial={{ opacity: 0, y: reduced ? 0 : 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: EASE }}>
            <MessageCard m={SORTED[at].message} onCopy={copy} />
          </motion.div>
        </AnimatePresence>
      </ul>
      <div role="radiogroup" aria-label="Kinds of messages" className="grid grid-cols-5 rounded-[20px] border border-hairline bg-card p-1">
        {SORTED.map(({ kind, icon: Icon }, i) => (
          <button key={kind} type="button" role="radio" aria-checked={i === at} onClick={() => setAt(i)} className={`relative flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-2xl text-[13px] font-semibold ${i === at ? 'text-cobalt-text' : 'text-muted'}`}>
            {i === at && <motion.span layoutId={pill} className="absolute inset-0 rounded-2xl bg-cobalt-soft" transition={reduced ? { duration: 0 } : { duration: 0.3, ease: EASE }} aria-hidden />}
            <Icon className="relative size-5" aria-hidden />
            <span className="relative">{kind}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

/** The warning as it stands over a chat. */
function Warning() {
  return (
    <div className="space-y-3 rounded-[28px] border border-hairline bg-canvas-2 p-4">
      <div className="rounded-[20px] border border-danger/30 bg-danger-soft p-4">
        <p className="flex items-center gap-2 text-[17px] font-semibold text-danger">
          <ShieldAlert className="size-5" aria-hidden />
          Likely scam
        </p>
        <p className="mt-1 text-[15px] leading-snug text-ink-2">The link installs an app</p>
      </div>
      <div className="mr-8 rounded-[20px] rounded-bl-md border border-hairline bg-card p-4">
        <p className="text-[16px] leading-relaxed text-ink-2">
          Your bank KYC expires today. Install the update:{' '}
          <span className="text-danger line-through decoration-1">KYC_Update.apk</span>
        </p>
        <p className="mt-1.5 text-[13px] text-muted">+91 98•• ••0 002</p>
      </div>
    </div>
  )
}

const ASKS: { icon: LucideIcon; label: string; asks: boolean; note: string }[] = [
  { icon: Globe, label: 'Go online', asks: false, note: 'Never asked for' },
  { icon: Layers, label: 'Draw over other apps', asks: false, note: 'Never asked for' },
  { icon: PersonStanding, label: 'Read your screen', asks: false, note: 'Never asked for' },
  { icon: MessageSquareText, label: 'Read and send SMS', asks: true, note: 'Only after you agree' },
]

function Permissions() {
  return (
    <ul className="divide-y divide-hairline overflow-hidden rounded-[28px] border border-hairline bg-card">
      {ASKS.map(({ icon: Icon, label, asks, note }) => (
        <li key={label} className="flex min-h-[74px] items-center gap-4 px-4 py-3.5 max-[359px]:gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-canvas-2 text-ink-2" aria-hidden>
            <Icon className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[17px] leading-snug font-semibold text-ink">{label}</span>
            <span className="mt-0.5 block text-[14px] leading-snug text-muted">{note}</span>
          </span>
          <span className={`grid size-8 shrink-0 place-items-center rounded-full ${asks ? 'bg-cobalt-soft text-cobalt-text' : 'bg-success-soft text-success'}`} aria-hidden>
            {asks ? <Check className="size-4" strokeWidth={2.6} /> : <X className="size-4" strokeWidth={2.6} />}
          </span>
        </li>
      ))}
    </ul>
  )
}

function Intro({ id, line, children }: { id: AppId; line: string; children: ReactNode }) {
  return (
    <div className="pt-8">
      <AppIcon id={id} className="size-[76px] shadow-card" />
      <h3 className="mt-5 font-display text-[36px] leading-none font-semibold tracking-[-0.03em] text-ink">{apps[id].name}</h3>
      <p className="mt-3 text-[18px] leading-[1.5] text-pretty text-muted">{line}</p>
      {children}
    </div>
  )
}

function Sms({ open }: { open: (id: SheetId) => void }) {
  return (
    <>
      <Intro id="sms-space" line="A calm, offline SMS app and expense tracker, made for India. Coming soon to Google Play.">
        <p className="mt-4 flex flex-wrap gap-x-6 text-[16px] font-semibold text-indigo-text">
          <a href={privacy.smsSpaceUrl} className="inline-flex min-h-12 items-center">Privacy policy</a>
          <a href={studio.releasesUrl} className="inline-flex min-h-12 items-center">Releases</a>
          <a href={privacy.feedbackUrl} className="inline-flex min-h-12 items-center">Feedback</a>
        </p>
      </Intro>
      <div className="pt-12">
        <Shots bleed />
      </div>
      <Feature title="Every SMS in its place" body="People, codes, money, bills and offers, sorted on your phone. Tap a kind, then copy the code." more="See the inbox" onMore={() => open('inbox')}>
        <Sorter />
      </Feature>
      <Feature title="See where your money goes" body="Bank messages become a monthly picture with a budget. Save it as PDF, Excel or CSV, with a password on the PDF if you like." more="See Finance" onMore={() => open('finance')}>
        <div className="stage rounded-[28px] border border-hairline px-3 pt-1 pb-3">
          <div className="smsapp finance-large !bg-transparent">
            <FinancePage />
          </div>
        </div>
      </Feature>
      <Feature title="Find any payment" body="Combine type, category and name. The sum follows, and the filters you use come back with one tap." more="See Finance" onMore={() => open('finance')}>
        <div className="stage overflow-hidden rounded-[28px] border border-hairline px-0.5 pt-1">
          <div className="smsapp finance-large no-scrollbar h-[330px] overflow-y-auto !bg-transparent px-2.5" tabIndex={0} role="region" aria-label="Sample payments">
            <PaymentsPage />
          </div>
        </div>
      </Feature>
      <Feature title="A warning before you tap" body="A likely scam says so, and says why. You are asked before a risky link opens." more="See Scam Guard" onMore={() => open('scam-guard')}>
        <Warning />
      </Feature>
      <Feature title="Private by design" body="What SMS Space asks your phone for, and what it never does." more="See every permission" onMore={() => open('privacy-proof')}>
        <Permissions />
      </Feature>
      <section aria-labelledby="flow-title" className="pt-16">
        <h3 id="flow-title" className="font-display text-[28px] leading-[1.1] font-semibold tracking-[-0.02em] text-ink">From install to inbox</h3>
        <ol className="mt-6">
          {FLOW.map((step, i) => (
            <li key={step.title} className="relative flex gap-4 pb-7 last:pb-0">
              {i < FLOW.length - 1 && <span className="absolute top-10 bottom-0 left-[19px] w-px bg-hairline-strong" aria-hidden />}
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-cobalt text-[16px] font-semibold text-white tabular">{i + 1}</span>
              <div className="pt-1.5">
                <p className="text-[18px] leading-snug font-semibold text-ink">{step.title}</p>
                <p className="mt-1 text-[16px] leading-relaxed text-muted">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}

function Wandrly({ open }: { open: (id: SheetId) => void }) {
  return (
    <>
      <Intro id="wandrly" line={apps.wandrly.tagline}>
        {apps.wandrly.webUrl && (
          <a href={apps.wandrly.webUrl} target="_blank" rel="noopener noreferrer" className="mt-6 flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-emerald text-[17px] font-semibold text-white active:bg-emerald-strong">
            Open Wandrly
            <ArrowUpRight className="size-5" aria-hidden />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        )}
        <p className="mt-3 text-center text-[14px] text-muted">Live on the web. The Android app is in progress.</p>
      </Intro>
      <Feature title="One plan for everyone" body="The route, the stops for each day and the budget. Tap a day." more="See trip planning" onMore={() => open('wandrly-plan')}>
        <TripDays compact />
      </Feature>
      <Feature title="Drive as a convoy" body="See who is sharing on today’s route. One tap tells the group." more="See the live map" onMore={() => open('wandrly-convoy')}>
        <ConvoyBoard compact />
      </Feature>
      <Feature title="Split it, settle it" body="One list of expenses, then the few payments that make it even." more="See shared costs" onMore={() => open('wandrly-split')}>
        <SettleUp compact />
      </Feature>
      <Feature title="Ask for a day out" body="Plan a day, a drive or a stay, and find real places on the way." more="See AI planning" onMore={() => open('wandrly-ideas')}>
        <AiPlanner compact />
      </Feature>
      <p className="mt-8 text-[14px] leading-relaxed text-muted">Shown with Wandrly’s own demo trip: sample people and amounts.</p>
    </>
  )
}

const FILL: Record<AppId, string> = { 'sms-space': 'bg-cobalt', wandrly: 'bg-emerald' }

export function PhoneApps({ onOpen }: { onOpen: (id: SheetId) => void }) {
  const [app, setApp] = useAppTab()
  const reduced = useReducedMotion()
  const pill = useId()
  const panel = useId()
  return (
    <section id="apps" aria-labelledby="apps-title" className="scroll-mt-14 px-5 pt-14 pb-20">
      <h2 id="apps-title" className="font-display text-[clamp(34px,9.7vw,42px)] leading-[1.04] font-semibold tracking-[-0.03em] text-ink">Pick an app and try it.</h2>
      <div className="sticky top-14 z-20 -mx-5 mt-5 bg-canvas px-5 py-2.5">
        <div role="tablist" aria-label="Claybird apps" className="grid grid-cols-2 rounded-full bg-canvas-3 p-1">
          {APP_IDS.map((id) => {
            const active = id === app
            return (
              <button
                key={id}
                type="button"
                role="tab"
                id={`tab-${id}`}
                aria-selected={active}
                aria-controls={panel}
                tabIndex={active ? 0 : -1}
                onClick={() => setApp(id)}
                onKeyDown={(e) => {
                  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
                  const other = APP_IDS.find((x) => x !== id)!
                  setApp(other)
                  document.getElementById(`tab-${other}`)?.focus()
                }}
                className={`relative flex min-h-12 items-center gap-1 rounded-full p-1.5 pr-3.5 text-[16px] max-[359px]:pr-2.5 max-[359px]:text-[14.5px] font-semibold ${active ? 'text-white' : 'text-muted'}`}
              >
                {active && <motion.span layoutId={pill} className={`absolute inset-0 rounded-full ${FILL[id]}`} transition={reduced ? { duration: 0 } : { duration: 0.32, ease: EASE }} aria-hidden />}
                <RoundAppIcon id={id} active={active} className="size-9" />
                <span className="relative flex-1 text-center whitespace-nowrap">{apps[id].name}</span>
              </button>
            )
          })}
        </div>
      </div>
      <div id={panel} role="tabpanel" aria-labelledby={`tab-${app}`}>
        <motion.div key={app} initial={{ opacity: 0, y: reduced ? 0 : 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease: EASE }}>
          {app === 'wandrly' ? <Wandrly open={onOpen} /> : <Sms open={onOpen} />}
        </motion.div>
      </div>
      <p className="mt-16 border-t border-hairline pt-8 font-display text-[24px] leading-[1.25] font-medium tracking-[-0.015em] text-balance text-ink">{ROADMAP_SLOT.body}</p>
    </section>
  )
}
