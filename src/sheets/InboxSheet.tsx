import { PhoneFrame, SheetOverview, StatCard } from '../components/ui'
import { SmsSpaceApp } from '../components/SmsSpaceApp'
import { useMediaQuery } from '../lib/useMediaQuery'

export function SmsSpacePhone({ compact = false }: { compact?: boolean }) {
  const desktop = useMediaQuery('(min-width: 768px)')
  return (
    <PhoneFrame width={compact ? 292 : 330} className={compact ? '' : 'md:!max-w-[304px]'} screen="smsapp-screen">
      <SmsSpaceApp interactive height={compact ? 404 : desktop ? 520 : 430} />
    </PhoneFrame>
  )
}

export function InboxSheet() {
  return (
    <div className="sheet-flow">
      <SheetOverview
        eyebrow="Smart Inbox · 1-tap OTPs"
        title="Every SMS lands in the right place, on your phone."
        body={
          <>
            <p>
              SMS Space sorts your messages into Personal, OTP, Finance, Services and Offers. It all happens on your
              phone, and nothing is uploaded.
            </p>
            <p>
              It is a full SMS app too: picture and group messages, scheduled sending, reminders on any message, and
              search by words, amounts and dates.
            </p>
          </>
        }
        highlights={[
          'OTPs show up front with a one-tap Copy button.',
          'Copied codes are marked sensitive, so keyboards and clipboard previews hide them.',
          'Codes, amounts and balances stay hidden on the lock screen by default.',
          'Bills, trips and bookings gather under Upcoming, with a reminder if you want one.',
          'If a scheduled message could not go, its alert says why and can send it from your other SIM.',
          'Offers stay silent, so only messages that matter make a sound.',
        ]}
      />
      <div className="grid gap-6 md:grid-cols-2 md:items-center">
        <div className="stage lumen rounded-3xl border border-hairline p-3 md:p-8">
          <SmsSpacePhone />
          <p className="mt-4 text-center text-[13px] text-muted-2">Try the tabs and filters, and tap a code to copy it. Made-up messages only.</p>
        </div>
        <div className="hidden md:grid md:grid-cols-2 md:gap-3">
          <StatCard value="5" label="Categories, sorted on the phone" />
          <StatCard value="8" label="Notification types you can turn off one by one" tint="cobalt" />
          <StatCard value="0" label="Network calls to sort a message" tint="success" />
          <StatCard value="5" label="App languages: English, Hindi, Telugu, Tamil, Urdu" tint="amber" />
        </div>
      </div>
      <p className="text-[13px] leading-relaxed text-muted-2">
        Picture and group messages use your SIM's mobile data. SMS Space itself never goes online.
      </p>
    </div>
  )
}
