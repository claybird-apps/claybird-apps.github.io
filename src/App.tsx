import { useCallback, useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { OverlayScrollbar } from './components/OverlayScrollbar'
import { EASE } from './lib/motion'
import { useMediaQuery } from './lib/useMediaQuery'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { TrustStrip } from './components/TrustStrip'
import { Apps } from './components/Apps'
import { Studio } from './components/Studio'
import { Principles } from './components/Principles'
import { Faq } from './components/Faq'
import { Footer } from './components/Footer'
import { Sheet } from './components/Sheet'
import { PhoneFacts, PhoneHero } from './phone/PhoneHero'
import { PhoneApps } from './phone/PhoneApps'
import { PhoneFaq, PhoneFooter, PhonePrinciples, PhoneStudio } from './phone/PhoneStory'
import { FeedbackLine } from './components/ui'
import { privacy } from './data/studio'
import { InboxSheet } from './sheets/InboxSheet'
import { FinanceSheet } from './sheets/FinanceSheet'
import { ScamSheet } from './sheets/ScamSheet'
import { PrivacySheet } from './sheets/PrivacySheet'
import { WandrlyConvoySheet, WandrlyIdeasSheet, WandrlyPlanSheet, WandrlySplitSheet } from './sheets/wandrly/WandrlySheets'
import { Inbox, Map, PieChart, Route, ShieldCheck, Sparkles, Wallet, WifiOff, type LucideIcon } from 'lucide-react'
import type { FrameTone } from './components/FramedIcon'
import { SHEET_IDS, sheetFromHash, writeSheetHash, type SheetId } from './lib/sheets'

const SHEETS: Record<SheetId, { title: string; short: string; icon: LucideIcon; tone: FrameTone; render: () => React.ReactNode }> = {
  inbox: { title: 'Smart Inbox & 1-tap OTPs', short: 'Inbox and OTPs', icon: Inbox, tone: 'cobalt', render: () => <InboxSheet /> },
  finance: { title: 'Offline finance, PDF & Excel', short: 'Finance', icon: PieChart, tone: 'indigo', render: () => <FinanceSheet /> },
  'scam-guard': { title: 'Sender ID & Scam Guard', short: 'Scam Guard', icon: ShieldCheck, tone: 'success', render: () => <ScamSheet /> },
  'privacy-proof': { title: 'Zero internet & DPDP', short: 'Privacy', icon: WifiOff, tone: 'indigo', render: () => <PrivacySheet /> },
  'wandrly-plan': { title: 'Wandrly · Plan the trip together', short: 'Trip planning', icon: Route, tone: 'emerald', render: () => <WandrlyPlanSheet /> },
  'wandrly-convoy': { title: 'Wandrly · Live map & convoy', short: 'Live map', icon: Map, tone: 'emerald', render: () => <WandrlyConvoySheet /> },
  'wandrly-split': { title: 'Wandrly · Split costs & settle up', short: 'Shared costs', icon: Wallet, tone: 'emerald', render: () => <WandrlySplitSheet /> },
  'wandrly-ideas': { title: 'Wandrly · Plan with AI & route ideas', short: 'AI planning', icon: Sparkles, tone: 'emerald', render: () => <WandrlyIdeasSheet /> },
}

/** The features of one app follow each other at the foot of a sheet on a phone. */
function nextOf(id: SheetId): SheetId {
  const group = SHEET_IDS.filter((x) => x.startsWith('wandrly') === id.startsWith('wandrly'))
  return group[(group.indexOf(id) + 1) % group.length]
}

export default function App() {
  const [sheet, setSheet] = useState<SheetId | null>(() => sheetFromHash())
  const [shown, setShown] = useState<SheetId | null>(sheet)
  const reduced = useReducedMotion()
  const desktop = useMediaQuery('(min-width: 768px)')
  const [origin, setOrigin] = useState('50% 50%')
  const recede = sheet !== null && desktop && !reduced

  // Keep the last sheet's content mounted while it slides away.
  useEffect(() => {
    if (sheet) setShown(sheet)
  }, [sheet])

  useEffect(() => {
    const onHash = () => setSheet(sheetFromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // The page recedes toward the middle of what is on screen, not the middle of the whole document.
  useEffect(() => {
    if (sheet) setOrigin(`50% ${window.scrollY + window.innerHeight / 2}px`)
  }, [sheet])

  const open = useCallback((id: SheetId) => {
    writeSheetHash(id)
    setSheet(id)
  }, [])

  const close = useCallback(() => {
    writeSheetHash(null)
    setSheet(null)
  }, [])

  return (
    <>
      <a
        href="#apps"
        className="sr-only z-[90] rounded-lg bg-ink px-4 py-2 text-canvas focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <div className="column-guides" aria-hidden>
        <div>
          <span />
          <span />
          <span />
          <span />
        </div>
      </div>
      <motion.div
        className="relative z-[1]"
        inert={sheet !== null}
        style={{ transformOrigin: origin }}
        animate={recede ? { scale: 0.985, opacity: 0.92 } : { scale: 1, opacity: 1 }}
        transition={{ duration: 0.42, ease: EASE }}
      >
        <Header />
        {desktop ? (
          <>
            <main>
              <Hero />
              <TrustStrip />
              <Apps onOpen={open} />
              <Studio />
              <Principles />
              <Faq />
            </main>
            <Footer />
          </>
        ) : (
          <>
            <main>
              <PhoneHero />
              <PhoneFacts />
              <PhoneApps onOpen={open} />
              <PhoneStudio />
              <PhonePrinciples />
              <PhoneFaq />
            </main>
            <PhoneFooter />
          </>
        )}
      </motion.div>
      <OverlayScrollbar />
      <Sheet
        open={sheet !== null}
        onClose={close}
        title={shown ? SHEETS[shown].title : ''}
        short={shown ? SHEETS[shown].short : undefined}
        next={shown ? { label: SHEETS[nextOf(shown)].short, onNext: () => open(nextOf(shown)) } : undefined}
        icon={shown ? SHEETS[shown].icon : undefined}
        tone={shown ? SHEETS[shown].tone : undefined}
      >
        {shown && SHEETS[shown].render()}
        {shown && !shown.startsWith('wandrly') && <FeedbackLine href={privacy.feedbackUrl} />}
      </Sheet>
    </>
  )
}
