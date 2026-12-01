import { ChevronDown, Clock } from 'lucide-react'
import { useState } from 'react'
import { getSampleCandles, riskReward, type Signal } from '../lib/fixtures'
import { formatPrice, getInstrument } from '../lib/instruments'
import { CandleChart } from './CandleChart'
import { DirectionTag, StatusPill } from './StatusPill'

export function timeAgo(t: number, now: number) {
  const m = Math.round((now - t) / 60000)
  if (m < 60) return `${m}m ago`
  const h = Math.round(m / 60)
  if (h < 48) return `${h}h ago`
  return `${Math.round(h / 24)}d ago`
}

export function ConfidenceBar({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2" title={`${value}% of confluence checks agree`}>
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/[0.06]">
        <div className="h-full rounded-full bg-gradient-to-r from-gold-600 to-gold-200" style={{ width: `${value}%` }} />
      </div>
      <span className="font-mono text-xs text-silver-300">{value}%</span>
    </div>
  )
}

export function SignalCard({ signal, now, defaultOpen = false }: { signal: Signal; now: number; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  const inst = getInstrument(signal.instrument)
  const f = (v: number) => formatPrice(v, inst.digits)
  const rr = riskReward(signal)

  const levels = [
    { k: 'Entry', v: `${f(signal.entryLow)} – ${f(signal.entryHigh)}`, c: 'text-gold-200' },
    { k: 'Stop loss', v: f(signal.stopLoss), c: 'text-bear' },
    { k: 'TP1', v: f(signal.tp1), c: 'text-bull' },
    { k: 'TP2', v: f(signal.tp2), c: 'text-bull' },
    { k: 'TP3', v: f(signal.tp3), c: 'text-bull' },
  ]

  return (
    <article className="panel overflow-hidden transition hover:border-gold-400/20">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full flex-wrap items-center gap-x-3 gap-y-2 px-4 pt-4 pb-2 text-left"
      >
        <DirectionTag direction={signal.direction} />
        <span className="font-semibold text-silver-100">{inst.symbol}</span>
        <span className="rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[11px] text-silver-400">{signal.timeframe}</span>
        <StatusPill status={signal.status} />
        <span className="ml-auto flex items-center gap-4">
          <span className="hidden sm:block"><ConfidenceBar value={signal.confidence} /></span>
          <span className="flex items-center gap-1 text-xs text-silver-500">
            <Clock className="h-3 w-3" /> {timeAgo(signal.createdAt, now)}
          </span>
          <ChevronDown className={`h-4 w-4 text-silver-400 transition ${open ? 'rotate-180' : ''}`} />
        </span>
      </button>
      <dl className="grid w-full grid-cols-3 gap-2 px-4 pb-4 sm:grid-cols-6">
          {levels.map((l) => (
            <div key={l.k} className={l.k === 'Entry' ? 'col-span-3 sm:col-span-2' : ''}>
              <dt className="text-[10px] uppercase tracking-wider text-silver-500">{l.k}</dt>
              <dd className={`font-mono text-[13px] tabular ${l.c}`}>{l.v}</dd>
            </div>
          ))}
      </dl>

      {open && (
        <div className="animate-rise border-t border-white/[0.05] bg-ink-900/50 p-4">
          <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
            <div className="overflow-hidden rounded-xl border border-white/[0.05] bg-ink-950/60">
              <CandleChart
                height={220}
                ariaLabel={`${inst.symbol} sample chart with signal levels`}
                digits={inst.digits}
                candles={getSampleCandles(signal.instrument, signal.timeframe, 70)}
                levels={[
                  { price: (signal.entryLow + signal.entryHigh) / 2, label: 'ENTRY', color: '#e0c158' },
                  { price: signal.stopLoss, label: 'SL', color: '#ef5d5d', dashed: true },
                  { price: signal.tp1, label: 'TP1', color: '#2fbf8a', dashed: true },
                  { price: signal.tp2, label: 'TP2', color: '#2fbf8a', dashed: true },
                  { price: signal.tp3, label: 'TP3', color: '#2fbf8a', dashed: true },
                ]}
              />
            </div>
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <Stat k="Risk : Reward" v={`1 : ${rr.toFixed(1)}`} />
                <Stat k="Confidence" v={`${signal.confidence}%`} />
                <Stat k="Generated" v={new Date(signal.createdAt).toISOString().slice(0, 16).replace('T', ' ') + ' UTC'} small />
                <Stat k="Signal ID" v={signal.id} small />
              </div>
              <div>
                <h4 className="mb-1.5 text-[10px] uppercase tracking-wider text-silver-500">Confluence factors</h4>
                <ul className="flex flex-wrap gap-1.5">
                  {signal.factors.map((x) => (
                    <li key={x} className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 text-[11px] text-silver-300">{x}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-silver-300">
            <span className="mr-1 font-semibold text-silver-100">Analysis.</span>
            {signal.analysis}
          </p>
        </div>
      )}
    </article>
  )
}

function Stat({ k, v, small }: { k: string; v: string; small?: boolean }) {
  return (
    <div className="rounded-lg border border-white/[0.05] bg-white/[0.02] p-2.5">
      <div className="text-[10px] uppercase tracking-wider text-silver-500">{k}</div>
      <div className={`font-mono text-silver-100 ${small ? 'text-[11px]' : 'text-base'}`}>{v}</div>
    </div>
  )
}
