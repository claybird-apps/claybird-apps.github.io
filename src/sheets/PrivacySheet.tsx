import { useState } from 'react'
import { ArrowUpRight, KeyRound, ShieldCheck } from 'lucide-react'
import { SheetOverview, StatCard } from '../components/ui'
import { privacy } from '../data/studio'

interface PermissionRow {
  name: string
  /** The same in plain words, for a phone. */
  plain: string
  state: 'absent' | 'present' | 'optional'
  why: string
}

export const manifestRows: PermissionRow[] = [
  { name: 'INTERNET', plain: 'Go online', state: 'absent', why: 'Not declared, so Android gives the app no way to go online. This is what keeps your messages on the phone.' },
  { name: 'SYSTEM_ALERT_WINDOW', plain: 'Draw over other apps', state: 'absent', why: 'Not declared. The app cannot draw over other apps.' },
  { name: 'BIND_ACCESSIBILITY_SERVICE', plain: 'Read your screen', state: 'absent', why: 'No accessibility service. The app cannot read or control other apps’ screens.' },
  { name: 'READ_SMS · RECEIVE_SMS · SEND_SMS · WRITE_SMS', plain: 'Read and send SMS', state: 'present', why: 'The core of a default SMS app. Used only while SMS Space is your default SMS app and you have agreed to the notice.' },
  { name: 'RECEIVE_MMS · RECEIVE_WAP_PUSH', plain: 'Receive picture messages', state: 'present', why: 'Android requires these of every default SMS app. Android’s own MMS service fetches and sends picture and group messages over the SIM’s mobile data. The app itself stays offline.' },
  { name: 'READ_CONTACTS', plain: 'See contact names', state: 'optional', why: 'Shows saved names and photos instead of numbers. You can say no and keep using the app.' },
  { name: 'POST_NOTIFICATIONS', plain: 'Show notifications', state: 'present', why: 'Message, OTP, transaction and reminder notifications, in separate types you can turn off one by one.' },
  { name: 'SCHEDULE_EXACT_ALARM', plain: 'Send at an exact time', state: 'optional', why: 'Sends a message you scheduled at the time you set. Asked for only when you schedule one. Without it the message may go late.' },
  { name: 'NOTIFICATION ACCESS', plain: 'Read payment alerts', state: 'optional', why: 'Off by default. Reads payment alerts from bank, card, UPI and wallet apps, on your phone, to catch payments no SMS came for.' },
  { name: 'ACCESS_NETWORK_STATE', plain: 'Check if a network exists', state: 'present', why: 'Comes with a part of Android that lets sorting finish in the background. It can only check whether a network exists. Without INTERNET, nothing can be sent.' },
]

const STATE_STYLE: Record<PermissionRow['state'], string> = {
  absent: 'bg-success-soft text-success',
  present: 'bg-canvas-3 text-muted',
  optional: 'bg-amber-soft text-amber',
}

/** Bento view: the merged manifest as a diff, one permission per line, never wrapped. */
function ManifestDiff() {
  const absent = manifestRows.filter((r) => r.state === 'absent')
  return (
    <div className="overflow-hidden rounded-2xl border border-hairline bg-card font-mono text-[12px] leading-[1.9]">
      <div className="flex items-center justify-between gap-3 border-b border-hairline px-3.5 py-2 text-[11px] text-muted-2">
        <span className="whitespace-nowrap">AndroidManifest.xml</span>
        <span className="whitespace-nowrap">merged</span>
      </div>
      <div className="overflow-x-auto px-1.5 py-2 no-scrollbar">
        <p className="px-2 text-muted-2">{'<!-- not declared -->'}</p>
        {absent.map((row) => (
          <p key={row.name} className="flex gap-2.5 rounded-md bg-success-soft/60 px-2 whitespace-nowrap">
            <span className="text-success select-none" aria-hidden>−</span>
            <span className="text-ink-2">
              <span className="sr-only">Not declared: </span>
              {row.name}
            </span>
          </p>
        ))}
        <p className="mt-1 px-2 text-muted-2">{'<!-- declared -->'}</p>
        <p className="flex gap-2.5 px-2 whitespace-nowrap">
          <span className="text-muted-2 select-none" aria-hidden>+</span>
          <span className="text-muted">READ_SMS · RECEIVE_SMS</span>
        </p>
      </div>
    </div>
  )
}

export function ManifestInspector({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState<string>(manifestRows[0].name)
  if (compact) return <ManifestDiff />
  return (
    <div className="overflow-hidden rounded-2xl border border-hairline bg-card font-mono text-[12px]">
      <div className="hidden items-center justify-between border-b border-hairline bg-canvas-2 px-3 py-2 text-muted-2 md:flex">
        <span>AndroidManifest.xml · merged</span>
        <span className="hidden sm:inline">com.claybird.smsspace</span>
      </div>
      <ul>
        {manifestRows.map((row) => {
          const expanded = open === row.name
          return (
            <li key={row.name} className="border-b border-hairline last:border-0">
              <button
                type="button"
                onClick={() => setOpen(row.name)}
                aria-expanded={expanded}
                className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors max-md:min-h-14 max-md:px-4 duration-200 hover:bg-canvas-2"
              >
                <span className={`min-w-0 max-md:hidden ${row.state === 'absent' ? 'text-muted-2 line-through decoration-1' : 'text-ink-2'}`}>
                  {row.name}
                </span>
                <span className="min-w-0 font-sans text-[17px] font-semibold text-ink md:hidden">{row.plain}</span>
                <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold tracking-wide ${STATE_STYLE[row.state]}`}>
                  <span className="max-md:hidden">{row.state.toUpperCase()}</span>
                  <span className="font-sans text-[13px] tracking-normal md:hidden">{row.state === 'absent' ? 'Never' : row.state === 'optional' ? 'Your choice' : 'Needed'}</span>
                </span>
              </button>
              {expanded && <p className="px-4 pb-4 font-sans text-[16px] leading-relaxed text-muted md:px-3 md:pb-3 md:text-[13px]">{row.why}<span className="mt-2 block font-mono text-[12px] break-words text-muted-2 md:hidden">{row.name}</span></p>}
            </li>
          )
        })}
      </ul>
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
              analytics. Your messages, categories and ledger live in an encrypted database on your phone.
            </p>
            <p>
              Under India's DPDP Act, 2023, you agree to a clear notice before any SMS is processed, and you can withdraw
              that consent and erase everything from Settings at any time.
            </p>
          </>
        }
        highlights={[
          'What the app keeps on your phone is encrypted.',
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
              Encrypted with a passphrase only you know, and saved where you choose. Nobody can open one without it, not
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
      <div className="grid gap-0 max-md:grid-cols-[auto_1fr] max-md:gap-x-6 md:grid-cols-4 md:gap-3">
        <StatCard value="0" label="Servers run by Claybird" tint="success" />
        <StatCard value="0" label="Analytics, ad or crash SDKs" tint="success" />
        <StatCard value="Any time" label="Withdraw consent and erase everything, from Settings" />
        <StatCard value={`v${privacy.noticeVersion}`} label="Current privacy notice version" tint="cobalt" />
      </div>
    </div>
  )
}
