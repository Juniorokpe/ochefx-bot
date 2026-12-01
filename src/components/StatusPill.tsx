import { STATUS_META, type SignalStatus } from '../lib/fixtures'

const TONES = {
  gold: 'border-gold-400/30 bg-gold-400/10 text-gold-200',
  bull: 'border-bull/30 bg-bull/10 text-bull',
  bear: 'border-bear/30 bg-bear/10 text-bear',
  warn: 'border-warn/30 bg-warn/10 text-warn',
  muted: 'border-white/10 bg-white/[0.04] text-silver-400',
}

export function StatusPill({ status }: { status: SignalStatus }) {
  const meta = STATUS_META[status]
  const live = status === 'active' || status === 'triggered'
  return (
    <span
      title={meta.help}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${TONES[meta.tone]}`}
    >
      {live && <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-current" />}
      {meta.label}
    </span>
  )
}

export function DirectionTag({ direction }: { direction: 'BUY' | 'SELL' }) {
  return (
    <span
      className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-bold tracking-wider ${
        direction === 'BUY' ? 'bg-bull/15 text-bull' : 'bg-bear/15 text-bear'
      }`}
    >
      {direction}
    </span>
  )
}
