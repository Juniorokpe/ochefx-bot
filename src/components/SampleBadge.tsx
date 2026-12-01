import { FlaskConical } from 'lucide-react'
import { SAMPLE_AS_OF } from '../lib/fixtures'

export function SampleBadge({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-warn/30 bg-warn/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-warn ${className}`}
      title="Illustrative values generated locally. Not live market prices."
    >
      <FlaskConical className="h-3 w-3" aria-hidden />
      Sample data
    </span>
  )
}

export function SampleBanner() {
  const asOf = new Date(SAMPLE_AS_OF).toUTCString().replace(' GMT', ' UTC')
  return (
    <div
      role="note"
      className="flex flex-col gap-1 rounded-xl border border-warn/25 bg-warn/[0.07] px-4 py-3 text-sm text-silver-200 sm:flex-row sm:items-center sm:gap-3"
    >
      <SampleBadge className="self-start sm:self-auto" />
      <p>
        Prices, candles and signals on this screen are <strong className="text-silver-100">illustrative sample values</strong>{' '}
        (reference time {asOf}), not live quotes. The live market-data feed and signal engine connect in the next milestones.
      </p>
    </div>
  )
}
