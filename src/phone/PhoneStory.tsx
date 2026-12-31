import { useState } from 'react'
import { ArrowRight, Copy, Mail, MessageSquareText } from 'lucide-react'
import { FAQS, FaqRow } from '../components/Faq'
import { ROWS } from '../components/Principles'
import { FACTS } from '../components/Studio'
import { ClaybirdMark } from '../components/ui'
import { apps, privacy, studio } from '../data/studio'
import { appHash } from '../lib/appTab'
import { copyText } from '../lib/clipboard'
import { useToast } from '../lib/toast'

const H2 = 'font-display text-[clamp(34px,9.7vw,42px)] leading-[1.04] font-semibold tracking-[-0.03em] text-balance text-ink'

export function PhoneStudio() {
  return (
    <section id="studio" aria-labelledby="studio-title" className="scroll-mt-14 border-t border-hairline px-5 py-20">
      <ClaybirdMark className="size-16" />
      <h2 id="studio-title" className={`mt-6 ${H2}`}>Everyday problems deserve better apps.</h2>
      <p className="mt-6 text-[20px] leading-[1.5] text-pretty text-ink-2">
        {studio.name} is one person in {studio.city}, making apps for the small problems most people have quietly learned to live with.
      </p>
      <p className="mt-4 text-[17px] leading-relaxed text-pretty text-muted">
        Most free apps are packed with ads, clumsy to use, or locked behind a subscription. These are here to raise that bar: clean screens, smooth flows, real use.
      </p>
      <ul className="mt-10 border-t border-hairline-strong">
        {FACTS.map(({ icon: Icon, title, body }) => (
          <li key={title} className="flex gap-4 border-b border-hairline py-5">
            <Icon className="mt-0.5 size-6 shrink-0 text-indigo-text" aria-hidden />
            <div>
              <p className="text-[18px] leading-snug font-semibold text-ink">{title}</p>
              <p className="mt-1 text-[16px] leading-relaxed text-muted">{body}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function PhonePrinciples() {
  return (
    <section id="principles" aria-labelledby="principles-title" className="scroll-mt-14 bg-canvas-2 px-5 py-20">
      <h2 id="principles-title" className={H2}>Four rules before anything ships.</h2>
      <ol className="mt-10 space-y-9">
        {ROWS.map((row, i) => (
          <li key={row.label}>
            <p className="font-display text-[20px] font-semibold text-indigo-text tabular" aria-hidden>{i + 1}</p>
            <h3 className="mt-1 font-display text-[24px] leading-[1.15] font-semibold tracking-[-0.02em] text-ink">{row.title}</h3>
            <p className="mt-2 text-[17px] leading-relaxed text-pretty text-muted">{row.body}</p>
            {row.link && (
              <a href={row.link.href} className="mt-1 inline-flex min-h-12 items-center gap-2 text-[16px] font-semibold text-indigo-text">
                Read the privacy policy
                <ArrowRight className="size-4" aria-hidden />
              </a>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}

export function PhoneFaq() {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-14 px-5 py-20">
      <h2 id="faq-title" className={H2}>Good questions.</h2>
      <div className="mt-8 border-t border-hairline-strong">
        {FAQS.map((item, i) => (
          <FaqRow key={item.q} {...item} open={open === i} onToggle={() => setOpen(open === i ? null : i)} />
        ))}
      </div>
      <h3 className="mt-12 font-display text-[24px] leading-[1.15] font-semibold tracking-[-0.02em] text-ink">Tried SMS Space?</h3>
      <p className="mt-2 text-[17px] leading-relaxed text-muted">Tell us about a bug, a message in the wrong place or an idea. For Wandrly or anything else, write to us.</p>
      <a href={privacy.feedbackUrl} className="mt-5 flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-ink text-[17px] font-semibold text-canvas">
        <MessageSquareText className="size-5" aria-hidden />
        SMS Space feedback
      </a>
    </section>
  )
}

const LINKS: { title: string; links: { label: string; href: string; out?: boolean }[] }[] = [
  {
    title: 'Apps',
    links: [
      { label: 'SMS Space', href: appHash('sms-space') },
      { label: 'Wandrly', href: appHash('wandrly') },
      { label: 'Open Wandrly', href: apps.wandrly.webUrl ?? '#apps', out: true },
      { label: 'Releases', href: studio.releasesUrl },
    ],
  },
  {
    title: 'SMS Space',
    links: [
      { label: 'Privacy policy', href: privacy.smsSpaceUrl },
      { label: 'Your rights', href: `${privacy.smsSpaceUrl}#rights` },
      { label: 'Feedback', href: privacy.feedbackUrl },
    ],
  },
]

export function PhoneFooter() {
  const toast = useToast()
  const copy = async () => {
    const ok = await copyText(studio.email)
    toast(ok ? 'Email address copied' : `The address is ${studio.email}`, ok ? 'success' : 'info')
  }
  return (
    <footer className="border-t border-hairline bg-canvas-2 px-5 pt-14 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <p className="font-display text-[30px] leading-[1.1] font-semibold tracking-[-0.025em] text-ink">Say hello.</p>
      <p className="mt-2 text-[17px] leading-relaxed text-muted">Questions, ideas, privacy requests and grievances all reach the same desk.</p>
      <div className="mt-6 flex gap-2">
        <a href={`mailto:${studio.email}`} className="flex min-h-[54px] min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-indigo px-3 text-[clamp(14.5px,4.1vw,17px)] font-semibold text-on-indigo active:bg-indigo-strong">
          <Mail className="size-5 shrink-0 max-[359px]:hidden" aria-hidden />
          <span className="truncate">{studio.email}</span>
        </a>
        <button type="button" onClick={copy} aria-label={`Copy ${studio.email}`} className="grid size-[54px] shrink-0 place-items-center rounded-full border border-hairline-strong bg-card text-ink active:bg-canvas-3">
          <Copy className="size-5" aria-hidden />
        </button>
      </div>
      <div className="mt-12 grid grid-cols-2 gap-5">
        {LINKS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <p className="text-[14px] font-medium text-muted">{col.title}</p>
            <ul className="mt-1">
              {col.links.map((l) => (
                <li key={l.label}>
                  <a href={l.href} {...(l.out ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="flex min-h-12 items-center text-[17px] font-medium text-ink">
                    {l.label}
                    {l.out && <span className="sr-only"> (opens in a new tab)</span>}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className="mt-10 border-t border-hairline pt-5 text-[14px] leading-relaxed text-muted">
        © {studio.year} {studio.name}. No cookies, no analytics, no ads.
      </p>
    </footer>
  )
}
