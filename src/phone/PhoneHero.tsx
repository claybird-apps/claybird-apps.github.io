import { ChevronRight, Copy } from 'lucide-react'
import { AppIcon } from '../components/AppIcon'
import { SmsSpaceApp } from '../components/SmsSpaceApp'
import { PhoneFrame, SmsSpaceIcon } from '../components/ui'
import { APP_IDS, apps, studio, type AppId } from '../data/studio'
import { selectApp } from '../lib/appTab'

const LINE: Record<AppId, { what: string; status: string }> = {
  'sms-space': { what: 'Offline SMS for India', status: 'Coming soon to Android' },
  wandrly: { what: 'Road trips with friends', status: 'Live on the web' },
}

/** The first screen of a phone: what Claybird is, then its two apps as rows to tap, then one of them in use. */
export function PhoneHero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative pt-9">
      <div className="px-5">
        <p className="text-[15px] font-medium text-muted">Independent studio, {studio.city}</p>
        <h1 id="hero-title" className="mt-3 font-display text-[clamp(43px,12.6vw,56px)] leading-[1] font-semibold tracking-[-0.035em] text-ink">
          Calm apps built for real life.
        </h1>
        <p className="mt-5 text-[18px] leading-[1.5] text-pretty text-muted">They do one job well, ask only for what they need and stay out of your way.</p>
        <ul className="mt-8 divide-y divide-hairline overflow-hidden rounded-[26px] border border-hairline bg-card shadow-card">
          {APP_IDS.map((id) => (
            <li key={id}>
              <button type="button" onClick={() => selectApp(id, { scroll: true })} className="flex min-h-[92px] w-full items-center gap-4 px-4 py-3 text-left active:bg-canvas-2">
                <AppIcon id={id} className="size-14" />
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-[20px] leading-tight font-semibold tracking-tight text-ink">{apps[id].name}</span>
                  <span className="mt-0.5 block text-[clamp(14.5px,4vw,16px)] leading-snug text-muted">{LINE[id].what}</span>
                  <span className={`mt-0.5 block text-[13px] font-semibold ${id === 'wandrly' ? 'text-emerald-text' : 'text-cobalt-text'}`}>{LINE[id].status}</span>
                </span>
                <ChevronRight className="size-5 shrink-0 text-muted-2" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div role="img" aria-label="SMS Space with sample messages, and its alert for a one-time code" className="stage relative mt-10 h-[500px] overflow-hidden px-5 pt-6">
        <div className="relative z-10 mx-auto flex max-w-[350px] items-center gap-3 rounded-[24px] border border-hairline bg-card px-4 py-3.5 shadow-float">
          <SmsSpaceIcon className="size-9 self-start" />
          <div className="min-w-0 flex-1">
            <p className="text-[13px] text-muted">Acme Bank · now</p>
            <p className="text-[28px] leading-tight font-medium tracking-[0.04em] text-ink tabular">482 913</p>
            <p className="text-[14px] font-medium text-ink">To add a payee</p>
          </div>
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-cobalt text-white">
            <Copy className="size-5" />
          </span>
        </div>
        <div className="mt-5">
          <PhoneFrame width={320} screen="smsapp-screen">
            <SmsSpaceApp height={520} />
          </PhoneFrame>
        </div>
      </div>
    </section>
  )
}

const FACTS = [
  { value: '0', label: 'internet permission' },
  { value: '0', label: 'ads or trackers' },
  { value: '5', label: 'app languages' },
]

/** The one promise that matters, on its own dark ground. */
export function PhoneFacts() {
  return (
    <section data-facts aria-label="What SMS Space guarantees" className="bg-[#0a2540] px-5 py-14 text-white dark:bg-[#151a33]">
      <p className="font-display text-[34px] leading-[1.08] font-semibold tracking-[-0.025em] text-balance">Your messages never leave your phone.</p>
      <p className="mt-4 text-[17px] leading-relaxed text-white/75">SMS Space can’t go online. Data leaves only when you send, share or export it yourself.</p>
      <dl className="mt-9 grid grid-cols-3 gap-3 border-t border-white/15 pt-5">
        {FACTS.map((f) => (
          <div key={f.label} className="flex flex-col-reverse justify-end">
            <dt className="mt-1 text-[14px] leading-snug text-white/75">{f.label}</dt>
            <dd className="font-display text-[44px] leading-none font-semibold tabular">{f.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
