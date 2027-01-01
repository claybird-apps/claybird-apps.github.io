import { useId, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  Archive,
  Bell,
  Bus,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChartColumn,
  Copy,
  Inbox,
  KeyRound,
  Package,
  Pencil,
  ReceiptText,
  Search,
  Settings,
  ShoppingBag,
  SquarePen,
  Tag,
  Utensils,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import { BUDGET, RECEIVED, SPENT, formatInr, inboxMessages, offerMessages, otpMessages, payments, serviceMessages, spendCategories, type AppTab, type DemoMessage, type Kind } from '../data/demo'
import { copyText } from '../lib/clipboard'
import { EASE } from '../lib/motion'
import { PaymentsPage } from './PaymentsPage'
import { useToast } from '../lib/toast'

/** Icon and colour of each kind of message, as in the app. A person shows a letter instead. */
const KIND: Record<Kind, { icon: LucideIcon | null; hue: string }> = {
  Personal: { icon: null, hue: 'var(--app-text-2)' },
  OTP: { icon: KeyRound, hue: 'var(--app-link)' },
  Finance: { icon: ReceiptText, hue: 'var(--app-finance)' },
  Bills: { icon: ReceiptText, hue: 'var(--app-services)' },
  Orders: { icon: Package, hue: 'var(--app-orders)' },
  Bookings: { icon: Calendar, hue: 'var(--app-orders)' },
  Travel: { icon: Bus, hue: 'var(--app-travel)' },
  Offers: { icon: Tag, hue: 'var(--app-offers)' },
}

const TABS: { id: AppTab; label: string; icon: LucideIcon }[] = [
  { id: 'inbox', label: 'Inbox', icon: Inbox },
  { id: 'finance', label: 'Finance', icon: Wallet },
  { id: 'services', label: 'Services', icon: ReceiptText },
  { id: 'offers', label: 'Offers', icon: Tag },
]

const HEAD: Record<AppTab, { title: string; sub: string; subLink?: string; search: string | null; chips: string[]; icons: LucideIcon[] }> = {
  inbox: { title: 'SMS Space', sub: '2 unread', subLink: '1 scheduled', search: 'Search messages, amounts, dates', chips: ['All', 'Unread', 'OTPs', 'More'], icons: [Archive, Settings] },
  finance: { title: 'Finance', sub: 'Dec 2026 · SMS ledger', search: null, chips: [], icons: [Settings] },
  services: { title: 'Services', sub: '4 upcoming · 1 today', search: 'Search messages, amounts, dates', chips: ['All', 'Reminders', 'Bills', 'More'], icons: [Bell, Settings] },
  offers: { title: 'Offers', sub: 'Muted · No unread badges', search: 'Search offers and brands…', chips: [], icons: [Settings] },
}

const CATEGORY_ICON: Record<string, LucideIcon> = { food: Utensils, bills: ReceiptText, travel: Bus, shopping: ShoppingBag }

const tint = (hue: string, part = 12) => `color-mix(in srgb, ${hue} ${part}%, transparent)`

function OtpPill({ code, onCopy }: { code: string; onCopy?: (code: string) => void }) {
  const [copied, setCopied] = useState(false)
  const look = 'inline-flex items-center gap-1.5 rounded-full border px-2 py-[3px] text-[11.5px] font-semibold tracking-[0.06em] tabular transition-colors duration-200'
  const style = copied
    ? { color: 'var(--app-finance)', borderColor: tint('var(--app-finance)', 40), background: tint('var(--app-finance)') }
    : { color: 'var(--app-link)', borderColor: tint('var(--app-link)', 40), background: 'var(--app-card)' }
  const Icon = copied ? Check : Copy
  if (!onCopy) {
    return (
      <span className={look} style={style}>
        {code}
        <Icon className="size-3" aria-hidden />
      </span>
    )
  }
  return (
    <button
      type="button"
      className={`${look} hit active:scale-95`}
      style={style}
      aria-label={`Copy OTP ${code}`}
      onClick={() => {
        onCopy(code)
        setCopied(true)
        window.setTimeout(() => setCopied(false), 1600)
      }}
    >
      {code}
      <Icon className="size-3" aria-hidden />
    </button>
  )
}

/** One chat: name, unread count and time, the message, then its kind as a word and the code to copy. */
export function MessageCard({ m, onCopy, quietKind }: { m: DemoMessage; onCopy?: (code: string) => void; quietKind?: boolean }) {
  const { icon: Icon, hue } = KIND[m.kind]
  const showKind = m.kind !== 'Personal' && !quietKind
  return (
    <li
      className="flex gap-2.5 rounded-[16px] border px-2.5 py-2"
      style={{ background: m.unread ? 'var(--app-unread)' : 'var(--app-card)', borderColor: 'var(--app-line)' }}
    >
      <span
        className="grid size-8 shrink-0 place-items-center rounded-full text-[12px] font-semibold"
        style={{ background: m.unread ? 'var(--app-card)' : tint(hue), color: hue }}
        aria-hidden
      >
        {Icon ? <Icon className="size-[15px]" strokeWidth={2.3} /> : m.sender[0]}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <p className={`min-w-0 flex-1 truncate text-[12.5px] ${m.unread ? 'font-bold' : 'font-semibold'}`}>{m.sender}</p>
          {m.unread && (
            <span className="rounded-full px-1.5 py-px text-[9.5px] font-semibold text-white tabular" style={{ background: 'var(--app-primary)' }}>
              {m.unread}
              <span className="sr-only"> unread</span>
            </span>
          )}
          <span className="shrink-0 text-[10px]" style={{ color: m.unread ? 'var(--app-link)' : 'var(--app-text-3)' }}>{m.time}</span>
        </div>
        <p className="mt-px line-clamp-2 text-[11.5px] leading-[1.4]" style={{ color: m.unread ? 'var(--app-text)' : 'var(--app-text-2)' }}>{m.preview}</p>
        {(m.amount || m.due) && (
          <p className="mt-1 flex gap-1.5 text-[10px] font-medium">
            {m.amount && <span className="rounded-full px-1.5 py-px" style={{ background: 'var(--app-panel)' }}>{m.amount}</span>}
            {m.due && <span className="rounded-full px-1.5 py-px" style={{ background: tint('var(--app-link)'), color: 'var(--app-link)' }}>{m.due}</span>}
          </p>
        )}
        {(showKind || m.otp) && (
          <div className="mt-1 flex min-h-[17px] items-center justify-between gap-2">
            <span className="text-[10.5px] font-semibold" style={{ color: hue }}>{showKind ? m.kind : ''}</span>
            {m.otp && <OtpPill code={m.otp} onCopy={onCopy} />}
          </div>
        )}
      </div>
    </li>
  )
}

/** The day between two waves, as the app draws it. */
function DayLine({ children }: { children: ReactNode }) {
  const wave = (
    <svg viewBox="0 0 80 6" preserveAspectRatio="none" className="h-1.5 flex-1" aria-hidden>
      <path d="M0 3 q5 -4 10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0" fill="none" stroke="var(--app-line-strong)" strokeWidth="1" />
    </svg>
  )
  return (
    <div className="flex items-center gap-2 px-1 py-2 text-[9.5px] font-semibold tracking-[0.06em]" style={{ color: 'var(--app-text-2)' }}>
      {wave}
      {children}
      {wave}
    </div>
  )
}

export function FinancePage({ onAllPayments }: { onAllPayments?: () => void }) {
  const top = spendCategories.slice(0, 4)
  const look = 'flex items-center gap-2 rounded-[14px] border px-2.5 py-[7px] text-left'
  const style = { background: 'var(--app-card)', borderColor: 'var(--app-line)' }
  const all = (
    <>
      <ReceiptText className="size-4 shrink-0" style={{ color: 'var(--app-link)' }} aria-hidden />
      <span className="min-w-0">
        <span className="block text-[11.5px] leading-tight font-semibold">All payments</span>
        <span className="block text-[10px] leading-tight" style={{ color: 'var(--app-text-2)' }}>{payments.length} payments</span>
      </span>
    </>
  )
  return (
    <div className="space-y-2 pt-2">
      <div className="grid grid-cols-2 gap-2">
        {onAllPayments ? (
          <button type="button" onClick={onAllPayments} className={`${look} hit transition-transform duration-200 active:scale-[0.97]`} style={style}>{all}</button>
        ) : (
          <div className={look} style={style}>{all}</div>
        )}
        <div className={look} style={style}>
          <ChartColumn className="size-4 shrink-0" style={{ color: 'var(--app-link)' }} aria-hidden />
          <span className="min-w-0">
            <span className="block text-[11.5px] leading-tight font-semibold">Analytics</span>
            <span className="block text-[10px] leading-tight" style={{ color: 'var(--app-text-2)' }}>Dec 2026</span>
          </span>
        </div>
      </div>
      <div className="rounded-[16px] border px-3 pt-2 pb-2.5" style={{ background: 'linear-gradient(var(--app-hero), var(--app-card))', borderColor: 'var(--app-line)' }}>
        <div className="flex items-center justify-between text-[11px] font-semibold">
          <ChevronLeft className="size-3.5" style={{ color: 'var(--app-link)' }} aria-hidden />
          Dec 2026
          <ChevronRight className="size-3.5 opacity-40" aria-hidden />
        </div>
        <p className="mt-1 text-[11px] font-medium" style={{ color: 'var(--app-text-2)' }}>Spent</p>
        <div className="flex items-baseline gap-1.5">
          <p className="font-display text-[28px] leading-none font-semibold tracking-tight tabular">{formatInr(SPENT)}</p>
          <p className="text-[11px]" style={{ color: 'var(--app-text-2)' }}>of {formatInr(BUDGET)}</p>
          <Pencil className="ml-auto size-3.5 self-center" style={{ color: 'var(--app-link)' }} aria-hidden />
        </div>
        <div className="mt-2.5 h-1 rounded-full" style={{ background: 'var(--app-line-strong)' }}>
          <div className="h-full rounded-full" style={{ width: `${(SPENT / BUDGET) * 100}%`, background: 'var(--app-primary)' }} />
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-3 border-t pt-2 text-[10.5px]" style={{ borderColor: 'var(--app-line)', color: 'var(--app-text-2)' }}>
          <p>Received<b className="block text-[13px] font-semibold tabular" style={{ color: 'var(--app-finance)' }}>{formatInr(RECEIVED)}</b></p>
          <p className="border-l pl-3" style={{ borderColor: 'var(--app-line)' }}>More in than out<b className="block text-[13px] font-semibold tabular" style={{ color: 'var(--app-text)' }}>{formatInr(RECEIVED - SPENT)}</b></p>
        </div>
      </div>
      <div className="rounded-[16px] border px-3 py-2.5" style={{ background: 'var(--app-card)', borderColor: 'var(--app-line)' }}>
        <p className="text-[12.5px] font-semibold">Where your money went</p>
        <ul className="mt-1.5 space-y-2">
          {top.map((c) => {
            const Icon = CATEGORY_ICON[c.id]
            const share = Math.round((c.amount / SPENT) * 100)
            return (
              <li key={c.id} className="flex items-center gap-2">
                <span className="grid size-6 shrink-0 place-items-center rounded-full" style={{ background: tint(c.color, 16), color: c.color }} aria-hidden>
                  <Icon className="size-3" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex gap-1.5 text-[11px]">
                    <span className="flex-1 font-medium">{c.name}</span>
                    <span style={{ color: 'var(--app-text-2)' }}>{share}%</span>
                    <span className="font-semibold tabular">{formatInr(c.amount)}</span>
                  </p>
                  <div className="mt-1 h-1 rounded-full" style={{ background: 'var(--app-panel)' }}>
                    <div className="h-full rounded-full" style={{ width: `${share}%`, background: c.color }} />
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

/**
 * SMS Space's screens as they look now: the curved header with search and filters, one card for each chat, and the
 * floating bar with New SMS beside it. With `interactive`, the tabs, the OTPs filter and the codes work; without it
 * the whole thing is a picture (the hero).
 */
export function SmsSpaceApp({ interactive = false, height, className = '' }: { interactive?: boolean; height: number; className?: string }) {
  const [tab, setTab] = useState<AppTab>('inbox')
  const [filter, setFilter] = useState('All')
  const [allPayments, setAllPayments] = useState(false)
  const toast = useToast()
  const reduced = useReducedMotion()
  const pillId = useId()
  const panelId = useId()
  const inPayments = tab === 'finance' && allPayments
  const head = inPayments ? { ...HEAD.finance, title: 'All payments', sub: 'Dec 2026' } : HEAD[tab]

  const copyOtp = async (code: string) => {
    const ok = await copyText(code)
    toast(
      ok ? 'OTP copied · Never share OTPs with anyone asking over call or chat' : `Couldn't reach the clipboard here, so the code is ${code}. In the app it copies in one tap.`,
      ok ? 'success' : 'info',
    )
  }
  const onCopy = interactive ? copyOtp : undefined

  const messages =
    tab === 'services'
      ? filter === 'Bills' ? serviceMessages.filter((m) => m.kind === 'Bills') : serviceMessages
      : tab === 'offers'
        ? offerMessages
        : filter === 'OTPs' ? otpMessages : filter === 'Unread' ? inboxMessages.filter((m) => m.unread) : inboxMessages
  /** The filters that do something here; the others are only drawn. */
  const works = ['All', 'Unread', 'OTPs', 'Bills']

  return (
    <div className={`smsapp relative flex flex-col overflow-hidden ${className}`} style={{ height }}>
      <div className="relative z-10 rounded-b-[20px] px-3.5 pb-3 shadow-[0_6px_16px_-10px_rgba(25,100,235,0.35)] dark:shadow-none" style={{ background: 'var(--app-head)' }}>
        <div className="flex items-center gap-1.5 pt-1.5">
          {inPayments && (
            <button type="button" aria-label="Back to Finance" onClick={() => setAllPayments(false)} className="hit mr-1 grid size-8 shrink-0 place-items-center rounded-full border" style={{ background: 'var(--app-round)', borderColor: 'var(--app-line)' }}>
              <ChevronLeft className="size-3.5" aria-hidden />
            </button>
          )}
          <div className="min-w-0 flex-1">
            <p className="font-display text-[19px] leading-tight font-semibold tracking-tight">{head.title}</p>
            <p className="truncate text-[10px]" style={{ color: 'var(--app-text-2)' }}>{head.sub}{head.subLink && <> · <span className="font-semibold" style={{ color: 'var(--app-link)' }}>{head.subLink}</span></>}</p>
          </div>
          {head.icons.map((Icon, i) => (
            <span key={i} className="grid size-8 place-items-center rounded-full border" style={{ background: 'var(--app-round)', borderColor: 'var(--app-line)' }} aria-hidden>
              <Icon className="size-3.5" />
            </span>
          ))}
        </div>
        {head.search && (
          <div className="mt-2 flex items-center gap-2 rounded-full border px-3 py-[7px] text-[11px]" style={{ background: 'var(--app-field)', borderColor: 'var(--app-line)', color: 'var(--app-text-3)' }} aria-hidden>
            <Search className="size-3.5 shrink-0" />
            <span className="truncate">{head.search}</span>
          </div>
        )}
        {head.chips.length > 0 && (
          <div className="mt-2 flex gap-1.5" role={interactive ? 'group' : undefined} aria-label={interactive ? 'Filters' : undefined}>
            {head.chips.map((chip) => {
              const active = chip === filter
              const look = 'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10.5px] font-medium whitespace-nowrap transition-colors duration-200'
              const style = active
                ? { background: 'var(--app-primary)', borderColor: 'var(--app-primary)', color: '#fff' }
                : { background: 'var(--app-field)', borderColor: 'var(--app-line)', color: 'var(--app-text-2)' }
              if (interactive && works.includes(chip)) {
                return (
                  <button key={chip} type="button" aria-pressed={active} onClick={() => setFilter(chip)} className={`${look} hit`} style={style}>
                    {chip}
                  </button>
                )
              }
              return (
                <span key={chip} className={look} style={style}>
                  {chip}
                  {chip === 'More' && <ChevronDown className="size-3" aria-hidden />}
                </span>
              )
            })}
          </div>
        )}
      </div>

      <div id={panelId} role={interactive ? 'tabpanel' : undefined} aria-label={interactive ? head.title : undefined} tabIndex={interactive && inPayments ? 0 : undefined} className={`min-h-0 flex-1 px-2.5 ${inPayments ? 'no-scrollbar overflow-y-auto pb-[76px]' : ''}`}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab + filter + inPayments}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE }}
          >
            {inPayments ? (
              <PaymentsPage />
            ) : tab === 'finance' ? (
              <FinancePage onAllPayments={interactive ? () => setAllPayments(true) : undefined} />
            ) : (
              <>
                {tab === 'inbox' ? <DayLine>TODAY</DayLine> : <div className="h-2" />}
                <ul className="space-y-1.5">
                  {messages.map((m) => (
                    <MessageCard key={m.id} m={m} onCopy={onCopy} quietKind={tab === 'offers'} />
                  ))}
                </ul>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="absolute inset-x-2.5 bottom-2.5 z-10 flex items-center gap-1.5">
        <div
          className="flex flex-1 rounded-full border p-1 shadow-[0_4px_14px_-6px_rgba(15,23,42,0.3)]"
          style={{ background: 'var(--app-bar)', borderColor: 'var(--app-line)' }}
          role={interactive ? 'tablist' : undefined}
          aria-label={interactive ? 'SMS Space tabs' : undefined}
        >
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = id === tab
            const inner = (
              <>
                {active && (
                  <motion.span
                    layoutId={interactive ? `app-nav-${pillId}` : undefined}
                    className="absolute inset-0 rounded-full"
                    style={{ background: 'var(--app-selected)' }}
                    transition={reduced ? { duration: 0 } : { duration: 0.32, ease: EASE }}
                    aria-hidden
                  />
                )}
                <Icon className="relative size-[15px]" aria-hidden />
                <span className="relative">{label}</span>
              </>
            )
            const look = 'relative flex flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 text-[9.5px] font-medium transition-colors duration-200'
            const style = { color: active ? 'var(--app-link)' : 'var(--app-text-2)' }
            return interactive ? (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={panelId}
                className={look}
                style={style}
                onClick={() => {
                  setTab(id)
                  setFilter('All')
                  setAllPayments(false)
                }}
              >
                {inner}
              </button>
            ) : (
              <span key={id} className={look} style={style}>
                {inner}
              </span>
            )
          })}
        </div>
        <span className="grid size-11 shrink-0 place-items-center rounded-full text-white shadow-[0_4px_14px_-6px_rgba(25,100,235,0.7)]" style={{ background: 'var(--app-primary)' }} aria-hidden>
          <SquarePen className="size-[17px]" />
        </span>
      </div>
    </div>
  )
}
