import { useId, useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { useMediaQuery } from '../lib/useMediaQuery'

/** The finer points of a sheet: folded behind one button on a phone, simply there on a wider screen. */
export function PhoneFold({ label = 'More details', children }: { label?: string; children: ReactNode }) {
  const wide = useMediaQuery('(min-width: 768px)')
  const [open, setOpen] = useState(false)
  const id = useId()
  if (wide) return <>{children}</>
  return (
    <div className="border-y border-hairline">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="flex min-h-14 w-full items-center justify-between text-left text-[17px] font-semibold text-ink">
        {label}
        <ChevronDown className={`size-5 text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      <div id={id} hidden={!open} className="space-y-6 pb-6">
        {children}
      </div>
    </div>
  )
}
