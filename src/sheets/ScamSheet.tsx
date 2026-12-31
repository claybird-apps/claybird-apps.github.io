import { useId, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { AlertTriangle, ShieldCheck, ShieldAlert } from 'lucide-react'
import { Chip, SheetOverview, StatCard } from '../components/ui'
import { PhoneFold } from '../phone/PhoneFold'
import { EASE } from '../lib/motion'
import { brandNames, circleCodes, operatorCodes, sampleSenders, suffixMeaning, type SampleSender } from '../data/demo'

const SCAM_TEXT = 'Dear customer, your bank KYC expires today. Install the update now or your account will be blocked:'
const SCAM_LINK = 'kyc-verify.example/KYC_Update.apk'

function Decoded({ sender }: { sender: SampleSender }) {
  if (sender.kind === 'scam') {
    return (
      <div className="space-y-3">
        <div className="rounded-2xl border border-hairline bg-card p-4">
          <p className="font-mono text-[12px] text-muted-2">{sender.raw}</p>
          <p className="mt-1.5 text-[14px] leading-relaxed text-ink-2">
            {SCAM_TEXT}{' '}
            <span className="rounded bg-danger-soft px-1 font-mono text-[12px] break-all text-danger line-through decoration-1">{SCAM_LINK}</span>
          </p>
        </div>
        <div className="rounded-2xl border border-danger/30 bg-danger-soft p-4">
          <p className="flex items-center gap-2 font-display font-semibold text-danger">
            <ShieldAlert className="size-5" aria-hidden />
            Likely scam
          </p>
          <ul className="mt-2 space-y-1.5 text-[14px] text-ink-2">
            <li className="flex gap-2"><AlertTriangle className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden />The link installs an app. An app from a message can read your codes and take your money.</li>
          </ul>
          <p className="mt-3 text-[13px] text-muted">Nothing in the chat opens by a tap: you see where the link really goes and are asked first. You can say “Not a scam”, or copy the message for the 1930 helpline with your codes hidden.</p>
        </div>
      </div>
    )
  }

  const [prefix, brand, suffix] = sender.raw.split('-')
  const meaning = suffixMeaning[suffix]
  const operator = operatorCodes[prefix[0]] ?? 'Unknown network'
  const circle = circleCodes[prefix[1]] ?? 'Unknown circle'

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-[auto_auto_auto] justify-start gap-1.5 font-mono text-[22px] font-semibold tracking-tight md:text-[28px]" aria-hidden>
        <span className="rounded-lg bg-canvas-3 px-2 py-1 text-ink">{prefix}</span>
        <span className="rounded-lg bg-indigo-soft px-2 py-1 text-indigo-text">{brand}</span>
        <span className={`rounded-lg px-2 py-1 ${meaning.tint === 'success' ? 'bg-success-soft text-success' : meaning.tint === 'cobalt' ? 'bg-cobalt-soft text-cobalt-text' : meaning.tint === 'amber' ? 'bg-amber-soft text-amber' : 'bg-indigo-soft text-indigo-text'}`}>
          {suffix}
        </span>
      </div>
      <dl className="grid text-[15px] max-md:divide-y max-md:divide-hairline max-md:rounded-2xl max-md:border max-md:border-hairline max-md:bg-card max-md:px-4 md:grid-cols-3 md:gap-2 md:text-[14px]">
        <div className="max-md:grid max-md:grid-cols-[88px_1fr] max-md:items-baseline max-md:py-2.5 md:rounded-2xl md:border md:border-hairline md:bg-card md:p-3">
          <dt className="font-mono text-[12px] text-muted-2 md:text-[11px]">{prefix} · route</dt>
          <dd className="text-ink-2 md:mt-1">{operator} network, {circle}</dd>
        </div>
        <div className="max-md:grid max-md:grid-cols-[88px_1fr] max-md:items-baseline max-md:py-2.5 md:rounded-2xl md:border md:border-hairline md:bg-card md:p-3">
          <dt className="font-mono text-[12px] text-muted-2 md:text-[11px]">{brand} · sender</dt>
          <dd className="text-ink-2 md:mt-1">{brandNames[brand] ?? brand}</dd>
        </div>
        <div className="max-md:grid max-md:grid-cols-[88px_1fr] max-md:items-baseline max-md:py-2.5 md:rounded-2xl md:border md:border-hairline md:bg-card md:p-3">
          <dt className="font-mono text-[12px] text-muted-2 md:text-[11px]">-{suffix} · type</dt>
          <dd className="text-ink-2 md:mt-1">{meaning.label}. {meaning.detail}.</dd>
        </div>
      </dl>
      <p className="flex flex-wrap items-center gap-2 text-[14px] text-muted">
        <ShieldCheck className="size-4 text-success" aria-hidden />
        You will usually find it in <Chip tint={meaning.tint}>{meaning.filesTo}</Chip>
      </p>
    </div>
  )
}

const MINI: Record<string, { body: string; tag?: string; tint?: string }> = {
  bank: { body: 'Rs 349.00 paid to Sample Kitchen from A/c XX0000 on 19 Dec.', tag: 'Transactional', tint: 'bg-cobalt-soft text-cobalt-text' },
  govt: { body: 'Your application 0000 is received. No action is needed from you.', tag: 'Government', tint: 'bg-success-soft text-success' },
  fiber: { body: 'Your Demo Fiber plan renews on 24 Dec.', tag: 'Service', tint: 'bg-indigo-soft text-indigo-text' },
  store: { body: 'Weekend sale: 20% off on shoes. Ends Sunday.', tag: 'Promotional', tint: 'bg-amber-soft text-amber' },
}

/** The card view: one small SMS that changes with the chosen sender. */
function MiniMessage({ sender }: { sender: SampleSender }) {
  const scam = sender.kind === 'scam'
  const mini = MINI[sender.id]
  const brand = scam ? null : brandNames[sender.raw.split('-')[1]]
  return (
    <div className="overflow-hidden rounded-2xl border border-hairline bg-card">
      <div className="px-4 pt-3 pb-3.5">
        <div className="flex items-baseline justify-between gap-3">
          <p className="truncate font-mono text-[12px] font-semibold text-ink">{sender.raw}</p>
          <span className="shrink-0 font-mono text-[10px] text-muted-2">9:41</span>
        </div>
        {brand && <p className="text-[11px] text-muted-2">{brand}</p>}
        <p className="mt-2 text-[13px] leading-snug text-ink-2">
          {scam ? (
            <>
              Your bank KYC expires today. Install the update or your account will be blocked:{' '}
              <span className="font-mono text-[11px] break-all text-danger line-through decoration-1">KYC_Update.apk</span>
            </>
          ) : (
            mini.body
          )}
        </p>
        {!scam && mini.tag && (
          <span className={`mt-2.5 inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${mini.tint}`}>{mini.tag}</span>
        )}
      </div>
      {scam && (
        <p className="flex items-center gap-2 border-t border-danger/25 bg-danger-soft px-4 py-2 text-[12px] font-semibold text-danger">
          <ShieldAlert className="size-4 shrink-0" aria-hidden />
          Likely scam · The link installs an app
        </p>
      )}
    </div>
  )
}

export function HeaderPlayground({ compact = false }: { compact?: boolean }) {
  const [selected, setSelected] = useState(sampleSenders[0].id)
  const reduced = useReducedMotion()
  const pillId = useId()
  const sender = sampleSenders.find((s) => s.id === selected)!
  const list = compact ? sampleSenders.filter((s) => s.id !== 'fiber') : sampleSenders
  return (
    <div>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Sample SMS senders">
        {list.map((s) => {
          const active = s.id === selected
          const scam = s.kind === 'scam'
          return (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setSelected(s.id)}
              className={`relative rounded-lg border px-2.5 py-1.5 font-mono text-[12px] transition-colors duration-200 ${
                active
                  ? scam
                    ? 'border-transparent text-danger'
                    : 'border-transparent text-indigo-text'
                  : 'border-hairline text-muted hover:border-hairline-strong hover:text-ink'
              }`}
            >
              {active && (
                <motion.span
                  layoutId={`dlt-pill-${pillId}`}
                  className={`absolute -inset-px rounded-lg border ${scam ? 'border-danger/50 bg-danger-soft' : 'border-indigo/40 bg-indigo-soft'}`}
                  transition={reduced ? { duration: 0 } : { duration: 0.32, ease: EASE }}
                  aria-hidden
                />
              )}
              <span className="relative whitespace-nowrap">{s.raw}</span>
            </button>
          )
        })}
      </div>
      <div className={compact ? 'mt-4' : 'mt-5 min-h-[230px]'} aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={sender.id}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: EASE }}
          >
            {compact ? <MiniMessage sender={sender} /> : <Decoded sender={sender} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

export function ScamSheet() {
  return (
    <div className="sheet-flow">
      <SheetOverview
        eyebrow="Sender ID guide · Scam Guard"
        title="Know who really sent a message before you trust it."
        body={
          <p>
            Business SMS in India come from sender IDs like{' '}
            <span className="font-mono text-[0.92em] whitespace-nowrap text-ink-2">VM-ACMEBK-T</span>. The last letter says what kind of message
            it is: P for promotional, S for service, T for transactional and G for government. SMS Space explains these
            IDs, and warns you when a message looks like a scam.
          </p>
        }
        highlights={[
          'Shows what a sender ID means in plain words.',
          'Marks a likely scam and says why, in one line.',
          'Asks first, before a risky link opens.',
          'Warns only. A warned message is never cleaned up for you.',
        ]}
      />
      <div className="stage lumen rounded-3xl border border-hairline p-4 md:p-8">
        <p className="mb-3 text-[14px] text-muted-2">Pick a sample sender:</p>
        <HeaderPlayground />
      </div>
      <PhoneFold label="What the endings mean">
      <div className="grid gap-0 max-md:grid-cols-[auto_1fr] max-md:gap-x-6 md:grid-cols-4 md:gap-3">
        <StatCard value="-P" label="Promotional: offers, kept silent" tint="amber" />
        <StatCard value="-S" label="Service: bills, codes, updates" />
        <StatCard value="-T" label="Transactional: bank alerts" tint="cobalt" />
        <StatCard value="-G" label="Government notices" tint="success" />
      </div>
      <p className="text-[13px] leading-relaxed text-muted-2">
        The two letters before the first dash usually show the network and telecom circle the message came through.
        Sample senders are for illustration.
      </p>
      </PhoneFold>
    </div>
  )
}
