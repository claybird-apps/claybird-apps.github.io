import { useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowDownLeft, Bus, ReceiptText, ShoppingBag, Star, Users, Utensils, X, type LucideIcon } from 'lucide-react'
import { formatInr, payments, spendCategories } from '../data/demo'
import { EASE } from '../lib/motion'

const ICON: Record<string, LucideIcon> = { Food: Utensils, Bills: ReceiptText, Travel: Bus, Shopping: ShoppingBag, Salary: ArrowDownLeft, Other: Users }
const HUE: Record<string, string> = { ...Object.fromEntries(spendCategories.map((c) => [c.name, c.color])), Salary: 'var(--app-finance)' }
const tint = (hue: string) => `color-mix(in srgb, ${hue} 15%, transparent)`

type Type = 'All' | 'Debit' | 'Credit'
interface Chosen {
  type: Type
  categories: string[]
  who: string | null
}
const NONE: Chosen = { type: 'All', categories: [], who: null }

/** Combinations used before, as the app offers them. The first one was given a name and a star. */
const USED_BEFORE: { label: string; starred?: boolean; chosen: Chosen }[] = [
  { label: 'Eating out', starred: true, chosen: { type: 'Debit', categories: ['Food'], who: 'Sample Kitchen' } },
  { label: 'Debit · Bills +1', chosen: { type: 'Debit', categories: ['Bills', 'Travel'], who: null } },
]

const same = (a: Chosen, b: Chosen) => JSON.stringify(a) === JSON.stringify(b)

/**
 * All payments, with filters that really combine: type, any number of categories, and who. The sum above the list
 * always belongs to what is shown. `interactive` off draws it as a picture.
 */
export function PaymentsPage({ interactive = true, rows = 5 }: { interactive?: boolean; rows?: number }) {
  const [chosen, setChosen] = useState<Chosen>(NONE)
  const reduced = useReducedMotion()

  const shown = useMemo(
    () =>
      payments.filter(
        (p) =>
          (chosen.type === 'All' || Boolean(p.credit) === (chosen.type === 'Credit')) &&
          (chosen.categories.length === 0 || chosen.categories.includes(p.category)) &&
          (chosen.who === null || p.merchant === chosen.who),
      ),
    [chosen],
  )
  const names = new Set(shown.map((p) => p.merchant)).size
  const sum = shown.reduce((total, p) => total + (p.credit ? p.amount : -p.amount), 0)
  const filtered = !same(chosen, NONE)

  const chip = 'hit inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[10.5px] font-medium whitespace-nowrap transition-colors duration-200'
  const on = { background: 'var(--app-primary)', borderColor: 'var(--app-primary)', color: '#fff' }
  const off = { background: 'var(--app-field)', borderColor: 'var(--app-line)', color: 'var(--app-text-2)' }
  const soft = { background: tint('var(--app-link)'), borderColor: 'transparent', color: 'var(--app-link)' }

  const toggle = (name: string) =>
    setChosen((c) => ({ ...c, categories: c.categories.includes(name) ? c.categories.filter((x) => x !== name) : [...c.categories, name] }))

  return (
    <div className="space-y-2 pt-2" inert={!interactive}>
      <div className="no-scrollbar -mx-2.5 flex gap-1.5 overflow-x-auto px-2.5 py-0.5" role="group" aria-label="Type and category">
        {(['All', 'Debit', 'Credit'] as const).map((type) => (
          <button key={type} type="button" aria-pressed={chosen.type === type} onClick={() => setChosen((c) => ({ ...c, type }))} className={chip} style={chosen.type === type ? on : off}>
            {type}
          </button>
        ))}
        {spendCategories.slice(0, 4).map(({ name, color }) => {
          const active = chosen.categories.includes(name)
          return (
            <button key={name} type="button" aria-pressed={active} onClick={() => toggle(name)} className={chip} style={active ? on : off}>
              <span className="size-1.5 rounded-full" style={{ background: active ? '#fff' : color }} aria-hidden />
              {name}
            </button>
          )
        })}
      </div>

      <div className="no-scrollbar -mx-2.5 flex h-[26px] items-center gap-1.5 overflow-x-auto px-2.5">
        {filtered ? (
          <>
            {chosen.who && (
              <button type="button" className={chip} style={soft} onClick={() => setChosen((c) => ({ ...c, who: null }))} aria-label={`Remove ${chosen.who}`}>
                {chosen.who}
                <X className="size-3" aria-hidden />
              </button>
            )}
            {chosen.categories.length > 0 && (
              <button type="button" className={chip} style={soft} onClick={() => setChosen((c) => ({ ...c, categories: [] }))} aria-label="Remove the categories">
                {chosen.categories[0]}
                {chosen.categories.length > 1 && ` +${chosen.categories.length - 1}`}
                <X className="size-3" aria-hidden />
              </button>
            )}
            <button type="button" className="hit ml-auto shrink-0 pl-2 text-[10.5px] font-semibold" style={{ color: 'var(--app-link)' }} onClick={() => setChosen(NONE)}>
              Clear all
            </button>
          </>
        ) : (
          <>
            <span className="shrink-0 text-[10.5px] font-medium" style={{ color: 'var(--app-text-2)' }}>Used before</span>
            {USED_BEFORE.map((u) => (
              <button key={u.label} type="button" className={chip} style={{ ...off, background: 'var(--app-card)' }} onClick={() => setChosen(u.chosen)}>
                {u.starred && <Star className="size-3 fill-current" aria-hidden />}
                {u.label}
              </button>
            ))}
          </>
        )}
      </div>

      <p className="px-0.5 text-[11px] font-semibold tabular" aria-live={interactive ? 'polite' : undefined}>
        {shown.length} {shown.length === 1 ? 'payment' : 'payments'}
        {shown.length > 0 && (
          <>
            {' '}· {names} {names === 1 ? 'name' : 'names'} ·{' '}
            <span style={{ color: sum < 0 ? 'var(--app-debit)' : 'var(--app-finance)' }}>{`${sum < 0 ? '-' : '+'}${formatInr(Math.abs(sum))}`}</span>
          </>
        )}
      </p>

      <ul className="space-y-1.5" style={{ minHeight: rows * 46 }}>
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((p) => {
            const Icon = ICON[p.category]
            return (
              <motion.li
                key={p.id}
                layout={reduced ? false : 'position'}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                transition={{ duration: 0.22, ease: EASE }}
                className="flex items-center gap-2 rounded-[14px] border px-2.5 py-[7px]"
                style={{ background: 'var(--app-card)', borderColor: 'var(--app-line)' }}
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-full" style={{ background: tint(HUE[p.category]), color: HUE[p.category] }} aria-hidden>
                  <Icon className="size-3.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12px] leading-tight font-semibold">{p.merchant}</span>
                  <span className="block truncate text-[10px] leading-tight" style={{ color: 'var(--app-text-2)' }}>{p.category} · {p.date}</span>
                </span>
                <span className="shrink-0 text-[12px] font-semibold tabular" style={{ color: p.credit ? 'var(--app-finance)' : 'var(--app-debit)' }}>
                  {p.credit ? '+' : '-'}{formatInr(p.amount)}
                </span>
              </motion.li>
            )
          })}
        </AnimatePresence>
        {shown.length === 0 && (
          <li className="pt-8 text-center">
            <p className="text-[12.5px] font-semibold">No payments fit</p>
            <p className="mt-0.5 text-[11px]" style={{ color: 'var(--app-text-2)' }}>Try fewer filters.</p>
          </li>
        )}
      </ul>
    </div>
  )
}
