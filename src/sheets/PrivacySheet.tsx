import { useState } from 'react'
import { ArrowUpRight, KeyRound, ShieldCheck } from 'lucide-react'
import { SheetOverview, StatCard } from '../components/ui'
import { PhoneFold } from '../phone/PhoneFold'
import { useMediaQuery } from '../lib/useMediaQuery'
import { privacy } from '../data/studio'

interface PermissionRow {
  name: string
  /** The same in plain words, for a phone. */
  plain: string
  state: 'absent' | 'present' | 'optional'
  why: string
}

export const manifestRows: PermissionRow[] = [
  { name: 'INTERNET', plain: 'Go online', state: 'absent', why: 'Android gives the app no way to go online. This is what keeps your messages on the phone.' },
  { name: 'SYSTEM_ALERT_WINDOW', plain: 'Draw over other apps', state: 'absent', why: 'The app cannot draw over other apps.' },
  { name: 'BIND_ACCESSIBILITY_SERVICE', plain: 'Read your screen', state: 'absent', why: 'The app cannot read or control other apps’ screens.' },
  { name: 'READ_SMS · RECEIVE_SMS · SEND_SMS · WRITE_SMS', plain: 'Read and send SMS', state: 'present', why: 'The core of a default SMS app. Used only while SMS Space is your default SMS app and you have agreed to the notice.' },
  { name: 'RECEIVE_MMS · RECEIVE_WAP_PUSH', plain: 'Receive picture messages', state: 'present', why: 'Android asks this of every default SMS app. Picture and group messages use your SIM’s mobile data. The app itself stays offline.' },
  { name: 'READ_CONTACTS', plain: 'See contact names', state: 'optional', why: 'Shows saved names and photos instead of numbers. You can say no and keep using the app.' },
  { name: 'POST_NOTIFICATIONS', plain: 'Show notifications', state: 'present', why: 'Message, OTP, transaction and reminder notifications, in separate types you can turn off one by one.' },
  { name: 'SCHEDULE_EXACT_ALARM', plain: 'Send at an exact time', state: 'optional', why: 'Sends a message you scheduled at the time you set. Asked for only when you schedule one. Without it the message may go late.' },
  { name: 'NOTIFICATION ACCESS', plain: 'Read payment alerts', state: 'optional', why: 'Off by default. Reads payment alerts from bank, card, UPI and wallet apps, on your phone, to catch payments no SMS came for.' },
  { name: 'ACCESS_NETWORK_STATE', plain: 'Check if a network exists', state: 'present', why: 'It can only check whether a network exists. Nothing can be sent.' },
]

const STATE_STYLE: Record<PermissionRow['state'], string> = {
  absent: 'bg-success-soft text-success',
  present: 'bg-canvas-3 text-muted',
  optional: 'bg-amber-soft text-amber',
}

const STATE_WORD: Record<PermissionRow['state'], string> = { absent: 'Never', optional: 'Your choice', present: 'Needed' }

/** Card view: what the app never asks for, and what it does. */
function AsksShort() {
  return (
    <ul className="divide-y divide-hairline overflow-hidden rounded-2xl border border-hairline bg-card text-[14px]">
      {[...manifestRows.filter((r) => r.state === 'absent'), manifestRows.find((r) => r.name.startsWith('READ_SMS'))!].map((row) => (
        <li key={row.name} className="flex items-center justify-between gap-3 px-4 py-2.5">
          <span className="font-medium text-ink">{row.plain}</span>
          <span className={`rounded-md px-2 py-0.5 text-[12px] font-semibold ${STATE_STYLE[row.state]}`}>{STATE_WORD[row.state]}</span>
        </li>
      ))}
    </ul>
  )
}

export function ManifestInspector({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState<string>(manifestRows[0].name)
  const wide = useMediaQuery('(min-width: 768px)')
  const [all, setAll] = useState(false)
  // On a phone: what it never asks, the one it needs and the ones that are yours to choose. The rest is a tap away.
  const rows = wide || all ? manifestRows : manifestRows.filter((r) => r.state !== 'present' || r.name.startsWith('READ_SMS'))
  if (compact) return <AsksShort />
  return (
    <div className="overflow-hidden rounded-2xl border border-hairline bg-card">
      <ul>
        {rows.map((row) => {
          const expanded = open === row.name
          return (
            <li key={row.name} className="border-b border-hairline last:border-0">
              <button
                type="button"
                onClick={() => setOpen(row.name)}
                aria-expanded={expanded}
                className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors duration-200 hover:bg-canvas-2"
              >
                <span className="min-w-0 text-[17px] font-semibold text-ink md:text-[15px]">{row.plain}</span>
                <span className={`shrink-0 rounded-md px-2 py-0.5 text-[13px] font-semibold ${STATE_STYLE[row.state]}`}>{STATE_WORD[row.state]}</span>
              </button>
              {expanded && <p className="px-4 pb-4 text-[16px] leading-relaxed text-muted md:text-[14px]">{row.why}<span className="mt-2 block font-mono text-[12px] break-words text-muted-2">{row.name}</span></p>}
            </li>
          )
        })}
      </ul>
      {rows.length < manifestRows.length && (
        <button type="button" onClick={() => setAll(true)} className="min-h-12 w-full border-t border-hairline text-[16px] font-semibold text-indigo-text">
          Show all {manifestRows.length}
        </button>
      )}
    </div>
  )
}

export function PrivacySheet() {
  return (
    <div className="sheet-flow">
      <SheetOverview
        eyebrow="Zero internet · DPDP Act 2023"
        title="Private because it can't go online, not because we promise."
        body={
          <>
            <p>
              SMS Space does not ask Android for the internet permission. There are no servers, no accounts, no ads and no
              analytics. Your messages, categories and ledger stay on your phone, encrypted.
            </p>
            <p className="max-md:hidden">
              Under India's DPDP Act, 2023, you agree to a clear notice before any SMS is processed, and you can withdraw
              that consent and erase everything from Settings at any time.
            </p>
          </>
        }
        highlights={[
          'Android cloud backup and device transfer are turned off for app data.',
          'Your own backups are .smsbak files encrypted with your passphrase, made by hand or automatically.',
          'Data leaves only when you send, share, export or back it up yourself.',
        ]}
      />
      <div className="grid gap-6 md:grid-cols-[1.15fr_0.85fr]">
        <div>
          <p className="mb-3 text-[13px] text-muted-2">Tap a permission to see why it is there, or not.</p>
          <ManifestInspector />
        </div>
        <div className="space-y-3">
          <div className="rounded-2xl border border-hairline bg-card p-5">
            <p className="flex items-center gap-2 font-display text-base font-semibold text-ink">
              <KeyRound className="size-4 text-indigo-text" aria-hidden />
              .smsbak backups
            </p>
            <p className="mt-2 text-[14px] leading-relaxed text-muted">
              Encrypted with a passphrase only you know. They go to one SMS Space folder on your phone, or where you choose, and the
              folder stays if you remove the app. Nobody can open one without it, not
              even Claybird, so keep it safe.
            </p>
          </div>
          <a
            href={privacy.smsSpaceUrl}
            className="group flex items-center justify-between gap-3 rounded-2xl bg-indigo px-5 py-4 text-on-indigo transition-colors hover:bg-indigo-strong"
          >
            <span className="flex items-center gap-2 font-medium">
              <ShieldCheck className="size-5" aria-hidden />
              Read the SMS Space Privacy Policy
            </span>
            <ArrowUpRight className="size-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
          </a>
        </div>
      </div>
      <PhoneFold label="Your rights and the notice">
        <p className="text-[16px] leading-relaxed text-muted md:hidden">
          You agree to a clear notice before any SMS is processed, under India's DPDP Act, 2023. You can withdraw that consent and erase everything from Settings at any time.
        </p>
      <div className="grid gap-0 max-md:grid-cols-[auto_1fr] max-md:gap-x-6 md:grid-cols-4 md:gap-3">
        <StatCard value="0" label="Servers run by Claybird" tint="success" />
        <StatCard value="0" label="Analytics, ad or crash SDKs" tint="success" />
        <StatCard value="Any time" label="Withdraw consent and erase everything, from Settings" />
        <StatCard value={`v${privacy.noticeVersion}`} label="Current privacy notice version" tint="cobalt" />
      </div>
      </PhoneFold>
    </div>
  )
}
