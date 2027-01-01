import { useId, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { EASE } from '../lib/motion'
import { FileSpreadsheet, FileText, Lock, LockKeyhole } from 'lucide-react'
import { SheetOverview, StatCard } from '../components/ui'
import { PaymentsPage } from '../components/PaymentsPage'
import { PhoneFold } from '../phone/PhoneFold'
import { RECEIVED, SPENT as TOTAL, formatInr, spendCategories, transactions } from '../data/demo'

/** The file name the app gives an export of this month. */
const FILE = 'SMS-Space-Finance-2026-12-01-to-2026-12-19'

/** Donut chart of the sample month. Hover, focus or tap a slice to see it in the centre. */
export function SpendDonut({
  size = 220,
  interactive = true,
  legend = interactive,
}: {
  size?: number
  interactive?: boolean
  legend?: boolean | 'compact'
}) {
  const [active, setActive] = useState<string | null>(null)
  const stroke = size * 0.13
  const radius = size / 2 - stroke / 2 - 2
  const circumference = 2 * Math.PI * radius
  const gap = 3

  const arcs = useMemo(() => {
    let offset = 0
    return spendCategories.map((c) => {
      const length = (c.amount / TOTAL) * circumference
      const arc = { ...c, dash: Math.max(length - gap, 1), offset }
      offset += length
      return arc
    })
  }, [circumference])

  const current = spendCategories.find((c) => c.id === active)

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative" style={{ width: size, height: size }}>
        <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} className="-rotate-90" role="img" aria-label={`Sample December spending, ${formatInr(TOTAL)} in total`}>
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--canvas-3)" strokeWidth={stroke} />
          {arcs.map((arc) => (
            <circle
              key={arc.id}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={arc.color}
              strokeWidth={active === arc.id ? stroke + 6 : stroke}
              strokeDasharray={`${arc.dash} ${circumference}`}
              strokeDashoffset={-arc.offset}
              strokeLinecap="butt"
              opacity={active && active !== arc.id ? 0.35 : 1}
              style={{ transition: 'opacity 200ms cubic-bezier(0.22,1,0.36,1), stroke-width 200ms cubic-bezier(0.22,1,0.36,1)', cursor: interactive ? 'pointer' : undefined }}
              onMouseEnter={interactive ? () => setActive(arc.id) : undefined}
              onMouseLeave={interactive ? () => setActive(null) : undefined}
              data-own-tap={interactive ? '' : undefined}
              onClick={interactive ? () => setActive((prev) => (prev === arc.id ? null : arc.id)) : undefined}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center" aria-live="polite">
          {size >= 150 ? (
            <div className="max-w-[62%]">
              <p className="text-[11px] leading-tight font-medium tracking-wide text-muted-2 uppercase">{current ? current.name : 'December'}</p>
              <p className={`font-display font-semibold tracking-tight text-ink tabular ${size >= 200 ? 'text-2xl' : 'text-xl'}`}>
                {formatInr(current ? current.amount : TOTAL)}
              </p>
              <p className="text-[11px] text-muted-2 tabular">
                {current ? `${Math.round((current.amount / TOTAL) * 100)}% of spend` : 'Spent this month'}
              </p>
            </div>
          ) : (
            <div>
              <p className="text-[9px] font-medium tracking-wide text-muted-2 uppercase">Spent</p>
              <p className="font-display text-[15px] font-semibold tracking-tight text-ink tabular">{formatInr(TOTAL)}</p>
            </div>
          )}
        </div>
      </div>
      {legend === 'compact' && (
        <ul className="flex flex-wrap justify-center gap-x-1 gap-y-1">
          {spendCategories.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onMouseEnter={() => setActive(c.id)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(c.id)}
                onBlur={() => setActive(null)}
                onClick={() => setActive((prev) => (prev === c.id ? null : c.id))}
                aria-pressed={active === c.id}
                className={`flex items-center gap-1.5 rounded-full px-2 py-1 text-[11.5px] transition-colors duration-200 ${
                  active === c.id ? 'bg-canvas-2 text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                <span className="size-2 shrink-0 rounded-full" style={{ background: c.color }} />
                {c.name}
              </button>
            </li>
          ))}
        </ul>
      )}
      {legend === true && (
        <ul className="grid w-full grid-cols-2 gap-1.5">
          {spendCategories.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onMouseEnter={() => setActive(c.id)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(c.id)}
                onBlur={() => setActive(null)}
                onClick={() => setActive((prev) => (prev === c.id ? null : c.id))}
                aria-pressed={active === c.id}
                className={`flex w-full items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left text-[12px] transition-colors ${
                  active === c.id ? 'border-hairline-strong bg-card text-ink' : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                <span className="size-2.5 shrink-0 rounded-full" style={{ background: c.color }} />
                <span>{c.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

type ExportView = 'pdf' | 'excel'
type Format = 'PDF' | 'XLSX' | 'CSV'

/** Bento view: the three export formats, previewed as the file you would get. */
export function ExportFormats() {
  const [format, setFormat] = useState<Format>('PDF')
  const reduced = useReducedMotion()
  const pillId = useId()
  return (
    <div className="min-w-0">
      <div className="inline-flex rounded-full border border-hairline bg-card p-0.5" role="radiogroup" aria-label="Export format">
        {(['PDF', 'XLSX', 'CSV'] as const).map((f) => (
          <button
            key={f}
            type="button"
            role="radio"
            aria-checked={format === f}
            onClick={() => setFormat(f)}
            className={`relative rounded-full px-3 py-1 font-mono text-[11px] font-semibold transition-colors duration-200 ${
              format === f ? 'text-on-indigo' : 'text-muted hover:text-ink'
            }`}
          >
            {format === f && (
              <motion.span
                layoutId={`format-pill-${pillId}`}
                className="absolute inset-0 rounded-full bg-indigo"
                transition={reduced ? { duration: 0 } : { duration: 0.32, ease: EASE }}
                aria-hidden
              />
            )}
            <span className="relative">{f}</span>
          </button>
        ))}
      </div>
      <div className="mt-3 h-[118px] overflow-hidden rounded-xl border border-hairline bg-card p-3" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={format}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE }}
          >
            {format === 'PDF' && (
              <>
                <p className="truncate font-mono text-[11px] text-muted-2">{FILE}.pdf</p>
                <p className="mt-1.5 text-[13px] font-semibold text-ink">Finance report</p>
                <p className="text-[12px] text-muted">Spending breakdown, category totals and every transaction.</p>
                <div className="mt-2 flex gap-1" aria-hidden>
                  {spendCategories.map((c) => (
                    <span key={c.id} className="h-1.5 rounded-full" style={{ background: c.color, flexGrow: c.amount }} />
                  ))}
                </div>
              </>
            )}
            {format === 'XLSX' && (
              <>
                <p className="truncate font-mono text-[11px] text-muted-2">{FILE}.xlsx</p>
                <p className="mt-1.5 text-[13px] font-semibold text-ink">Finance report</p>
                <ul className="mt-1.5 space-y-0.5 text-[12px] text-muted">
                  <li>Dashboard</li>
                  <li>Category Summary</li>
                  <li>Transactions</li>
                </ul>
              </>
            )}
            {format === 'CSV' && (
              <pre className="font-mono text-[11px] leading-[1.55] whitespace-pre text-muted">
                <span className="text-muted-2">Date,Time,Merchant,Category,…</span>
                {transactions.slice(0, 4).map((t) => `\n${t.iso},${t.time},${t.merchant},${t.category},…`).join('')}
              </pre>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
type SheetTab = 'Dashboard' | 'Category Summary' | 'Transactions'

/** A PDF with its own password: shut until it is typed, in any PDF app. */
function PdfWithPassword() {
  const [locked, setLocked] = useState(false)
  const reduced = useReducedMotion()
  return (
    <>
      <div className="relative">
        <div className={`transition-[filter,opacity] duration-300 ${locked ? 'opacity-60 blur-[7px]' : ''}`} aria-hidden={locked}>
          <PdfPreview />
        </div>
        <AnimatePresence>
          {locked && (
            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24, ease: EASE }}
              className="absolute inset-0 grid place-items-center"
            >
              <div className="w-[min(260px,86%)] rounded-2xl border border-[#E2E8F0] bg-white p-5 text-center text-[#0F172A] shadow-float">
                <LockKeyhole className="mx-auto size-6 text-[#1659D1]" aria-hidden />
                <p className="mt-2 font-display text-[17px] font-semibold">This PDF has a password</p>
                <p className="mt-1 text-[13px] leading-snug text-[#475569]">It opens only for someone who knows it. SMS Space does not keep it.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={locked}
        onClick={() => setLocked(!locked)}
        className="mt-3 flex min-h-12 w-full items-center justify-between gap-4 rounded-2xl border border-hairline bg-card px-4 py-2.5 text-left"
      >
        <span>
          <span className="block text-[16px] font-semibold text-ink md:text-[14px]">Password on the PDF</span>
          <span className="block text-[14px] text-muted md:text-[12.5px]">Optional, and yours to choose</span>
        </span>
        <span className={`relative h-6 w-10 shrink-0 rounded-full transition-colors duration-200 ${locked ? 'bg-cobalt' : 'bg-hairline-strong'}`} aria-hidden>
          <span className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${locked ? 'translate-x-4' : ''}`} />
        </span>
      </button>
    </>
  )
}

function PdfPreview() {
  return (
    <div className="rounded-2xl border border-hairline bg-white p-5 text-[#0F172A] shadow-card max-[359px]:p-4">
      <div className="flex items-start justify-between border-b border-[#E2E8F0] pb-3">
        <div>
          <p className="font-display text-base font-semibold">Finance report</p>
          <p className="text-[11px] text-[#475569]">1 Dec 2026 – 19 Dec 2026 · SMS Space by Claybird</p>
        </div>
        <span className="rounded-md bg-[#E6EFFF] px-2 py-0.5 font-mono text-[10px] text-[#1659D1]">PDF</span>
      </div>
      <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-5 max-[359px]:grid-cols-1 max-[359px]:justify-items-center max-[359px]:gap-4">
        <div className="[--canvas-3:#EEF1F8] [--ink:#0A2540] [--muted-2:#566478]">
          <SpendDonut size={120} interactive={false} />
        </div>
        <ul className="w-full space-y-1.5 text-[11px] max-[359px]:text-[13px]">
          {spendCategories.map((c) => (
            <li key={c.id} className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full" style={{ background: c.color }} />
                {c.name}
              </span>
              <span className="font-mono tabular">{formatInr(c.amount)}</span>
            </li>
          ))}
        </ul>
      </div>
      <table className="mt-4 w-full text-left text-[11px]">
        <thead className="text-[#475569]">
          <tr className="border-b border-[#E2E8F0]">
            <th className="py-1 font-medium">Date</th>
            <th className="py-1 font-medium">Merchant</th>
            <th className="py-1 text-right font-medium">Amount</th>
          </tr>
        </thead>
        <tbody>
          {transactions.slice(0, 4).map((t) => (
            <tr key={t.date + t.merchant} className="border-b border-[#F1F5F9]">
              <td className="py-1 font-mono">{t.date}</td>
              <td className="py-1">{t.merchant}</td>
              <td className="py-1 text-right font-mono tabular">{formatInr(t.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ExcelPreview() {
  const [tab, setTab] = useState<SheetTab>('Dashboard')
  const tabs: SheetTab[] = ['Dashboard', 'Category Summary', 'Transactions']
  return (
    <div className="overflow-hidden rounded-2xl border border-hairline bg-white text-[#0F172A] shadow-card">
      <div className="min-h-[188px] p-3 font-mono text-[11px]">
        {tab === 'Dashboard' && (
          <table className="w-full">
            <tbody>
              <tr className="text-[#475569]">
                <td className="py-1">Spent</td>
                <td className="py-1 text-right font-semibold text-[#0F172A] tabular">{formatInr(TOTAL)}</td>
              </tr>
              <tr className="border-t border-[#F1F5F9]">
                <td className="py-1">Received</td>
                <td className="py-1 text-right tabular">{formatInr(RECEIVED)}</td>
              </tr>
              <tr className="border-t border-[#F1F5F9]">
                <td className="py-1">Net</td>
                <td className="py-1 text-right tabular">{formatInr(RECEIVED - TOTAL)}</td>
              </tr>
              <tr className="border-t border-[#F1F5F9]">
                <td className="py-1">Top category</td>
                <td className="py-1 text-right tabular">{spendCategories[0].name}, {formatInr(spendCategories[0].amount)}</td>
              </tr>
              <tr className="border-t border-[#F1F5F9]">
                <td className="py-1">Daily average</td>
                <td className="py-1 text-right tabular">{formatInr(Math.round(TOTAL / 19))}</td>
              </tr>
            </tbody>
          </table>
        )}
        {tab === 'Category Summary' && (
          <table className="w-full">
            <thead className="text-[#475569]">
              <tr>
                <th className="py-1 text-left font-medium">Category</th>
                <th className="py-1 text-right font-medium">Share of spending</th>
              </tr>
            </thead>
            <tbody>
              {spendCategories.map((c) => (
                <tr key={c.id} className="border-t border-[#F1F5F9]">
                  <td className="py-1">{c.name}</td>
                  <td className="py-1 text-right tabular">{Math.round((c.amount / TOTAL) * 100)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {tab === 'Transactions' && (
          <table className="w-full">
            <tbody>
              {transactions.map((t) => (
                <tr key={t.date + t.merchant} className="border-t border-[#F1F5F9] first:border-0">
                  <td className="py-1">{t.date}</td>
                  <td className="py-1">{t.merchant}</td>
                  <td className="py-1 text-right tabular">{formatInr(t.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div className="flex gap-px border-t border-[#E2E8F0] bg-[#E2E8F0] text-[11px]" role="tablist" aria-label="Workbook sheets">
        {tabs.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`flex-1 truncate px-2 py-2 transition-colors ${
              tab === t ? 'bg-white font-semibold text-[#0B7A4B]' : 'bg-[#F6F8FC] text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  )
}

export function FinanceSheet() {
  const [view, setView] = useState<ExportView>('pdf')
  const reduced = useReducedMotion()
  const pillId = useId()
  return (
    <div className="sheet-flow">
      <SheetOverview
        eyebrow="Offline finance · PDF and Excel"
        title="Your bank SMS become a monthly ledger, with no account to sign in to."
        body={
          <p>
            SMS Space turns debit and credit alerts into a ledger with merchants and categories. When you want a copy,
            export it as a PDF report, a 3-sheet Excel workbook, or CSV.
          </p>
        }
        highlights={[
          'Categories, merchants and monthly totals are worked out on your phone.',
          'Set a monthly budget, name your own categories and see each Auto-Pay before it is charged.',
          'PDF and Excel files are made on the phone too. Nothing is uploaded to build them.',
          'Combine any filters on your payments: type, category, who, date and amount. The sum follows, and your last combinations stay one tap away.',
          'You can put a password on a PDF. Excel, CSV and a PDF without one are plain files. App Lock asks first if it is on.',
          'Optional payment alerts catch small payments that banks may stop texting about.',
        ]}
      />
      <div className="grid gap-4 md:gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="stage lumen rounded-3xl border border-hairline p-3 max-md:hidden md:p-7">
          <SpendDonut />
          <div className="smsapp mt-6 rounded-3xl border border-hairline px-4 pt-3 pb-4">
            <p className="font-display text-[17px] font-semibold">All payments</p>
            <div className="no-scrollbar -mx-2 h-[290px] overflow-y-auto px-2" tabIndex={0} role="region" aria-label="Sample payments">
              <PaymentsPage />
            </div>
          </div>
        </div>
        <div className="stage lumen rounded-3xl border border-hairline p-3 md:p-7">
          <div className="mb-4 inline-flex rounded-xl border border-hairline bg-card p-1" role="tablist" aria-label="Export format">
            {(
              [
                ['pdf', 'PDF report', FileText],
                ['excel', '3-sheet Excel', FileSpreadsheet],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={view === id}
                onClick={() => setView(id)}
                className={`relative inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors duration-200 ${
                  view === id ? 'text-on-indigo' : 'text-muted hover:text-ink'
                }`}
              >
                {view === id && (
                  <motion.span
                    layoutId={`export-pill-${pillId}`}
                    className="absolute inset-0 rounded-lg bg-indigo"
                    transition={reduced ? { duration: 0 } : { duration: 0.32, ease: EASE }}
                    aria-hidden
                  />
                )}
                <Icon className="relative size-4" aria-hidden />
                <span className="relative">{label}</span>
              </button>
            ))}
          </div>
          {view === 'pdf' ? <PdfWithPassword /> : <ExcelPreview />}
        </div>
      </div>
      <PhoneFold label="Small UPI payments and files">
      <div className="grid gap-3 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="rounded-2xl border border-hairline bg-card p-5">
          <p className="flex items-center gap-2 font-display text-[19px] max-md:flex-wrap font-semibold text-ink md:text-base">
            <span className="rounded-md bg-amber-soft px-1.5 py-0.5 font-mono text-[13px] text-amber max-md:whitespace-nowrap md:text-[11px]">1 Jan 2027</span>
            Small UPI payments may go quiet
          </p>
          <p className="mt-2 text-[16px] leading-relaxed text-muted md:text-[14px]">
            From 1 January 2027, RBI's rules let banks skip SMS alerts for payments of ₹500 or less. If you turn it on,
            SMS Space reads payment alerts of any amount from bank, card, UPI and wallet apps, on your phone, so those
            payments still reach your ledger. WhatsApp receipts, bank emails and any other app each have their own switch. All of it is off
            by default.
          </p>
        </div>
        <StatCard value="3" label="Excel sheets: Dashboard, Category Summary, Transactions" tint="success" />
        <div className="rounded-2xl border border-hairline bg-card px-4 py-4 text-indigo-text shadow-edge">
          <Lock className="size-5" aria-hidden />
          <p className="mt-2 text-[16px] leading-snug text-muted md:text-[13px]">
            Shared copies are deleted from SMS Space after about an hour. The file you saved stays where you put it.
          </p>
        </div>
      </div>
      </PhoneFold>
    </div>
  )
}
