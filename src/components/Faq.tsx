import { useId, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Plus } from 'lucide-react'
import { SectionHeading } from './ui'
import { apps, privacy, studio } from '../data/studio'
import { EASE } from '../lib/motion'

export const FAQS = [
  {
    q: 'What is Claybird?',
    a: `An independent, one-person app studio in ${studio.city}. It makes apps for everyday problems, starting with SMS Space, an offline SMS organizer and expense tracker for Android, and Wandrly, a group road trip planner and expense splitter.`,
  },
  {
    q: 'Are Claybird apps free? How is that sustainable?',
    a: 'Both apps are free and carry no ads. The studio is small and self-funded, which keeps costs low. If a feature is ever paid, it will be optional, fair and low-cost, with the value first, and never ads or dark patterns.',
  },
  {
    q: 'What’s coming next?',
    a: 'SMS Space is getting ready for Google Play, and Wandrly’s Android app is in progress. When there is a new app, it will appear in the app switcher on this page.',
  },
  {
    q: 'How does SMS Space sort SMS with zero internet?',
    a: 'All the sorting happens on your phone, so there is nothing to look up online and nothing is uploaded. If a message lands in the wrong place, move it and SMS Space can remember that for the sender.',
  },
  {
    q: 'How do SMS Space backups work without cloud sync?',
    a: 'You export a .smsbak file. It goes to the SMS Space folder in your phone’s Documents, or wherever you choose, such as a USB drive or a cloud folder you already use. That folder stays if you remove the app, so you can find your backup again. The file is encrypted with your own passphrase before it leaves the app. If you turn on automatic backup, SMS Space makes one by itself, every day or week, in the same folder. Android cloud backup is turned off for app data, so nothing is copied without you.',
  },
  {
    q: 'Do picture and group messages work without internet?',
    a: 'Yes. They use your SIM’s mobile data, while SMS Space itself stays offline. Location and other details are removed from photos you send. Your carrier may charge for MMS.',
  },
  {
    q: 'Where can I try Wandrly?',
    a: `Open ${apps.wandrly.webUrl?.replace('https://', '').replace(/\/$/, '')} in your browser and sign in with Google. It works as a web app you can install on your phone; the Android app is in progress.`,
  },
  {
    q: 'Where should I download SMS Space from?',
    a: `Only from Google Play, once it is live, or from ${studio.name}'s GitHub Releases page. Copies from anywhere else could be changed.`,
  },
]

export function FaqRow({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) {
  const id = useId()
  const reduced = useReducedMotion()
  return (
    <div className="border-b border-hairline">
      <h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={id}
          className="flex w-full items-center justify-between gap-6 py-5 text-left font-display text-[17px] max-md:min-h-16 font-medium tracking-tight text-ink md:text-lg"
        >
          {q}
          <Plus
            className={`size-5 shrink-0 text-muted transition-transform duration-200 ${open ? 'rotate-45 text-indigo-text' : ''}`}
            aria-hidden
          />
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            role="region"
            initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduced ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
            className="overflow-hidden"
          >
            <p className="max-w-3xl pb-6 text-[15px] leading-relaxed text-muted">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function Faq() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <section id="faq" aria-labelledby="faq-title" className="relative scroll-mt-16 border-t border-hairline bg-canvas-2 py-20 md:py-28">
      <div className="mx-auto grid w-[min(1200px,calc(100%-32px))] gap-10 md:w-[min(1200px,calc(100%-48px))] lg:grid-cols-[0.8fr_1.2fr]">
        <div className="lg:sticky lg:top-24 lg:self-start">
        <SectionHeading
          id="faq-title"
          eyebrow="Questions"
          title="About the studio, and the apps."
          lead={
            <>
              Something else? Write to{' '}
              <a className="font-medium text-indigo-text underline decoration-1 underline-offset-4" href={`mailto:${studio.email}`}>
                {studio.email}
              </a>
              , or{' '}
              <a className="font-medium text-indigo-text underline decoration-1 underline-offset-4" href={privacy.feedbackUrl}>
                give feedback on SMS Space
              </a>
              .
            </>
          }
        />
        </div>
        <div className="border-t border-hairline">
          {FAQS.map((item, index) => (
            <FaqRow key={item.q} {...item} open={open === index} onToggle={() => setOpen(open === index ? null : index)} />
          ))}
        </div>
      </div>
    </section>
  )
}
