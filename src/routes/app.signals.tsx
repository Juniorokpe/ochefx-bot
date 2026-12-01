import { createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { SampleBadge, SampleBanner } from '../components/SampleBadge'
import { SignalCard } from '../components/SignalCard'
import { outcomeR, SAMPLE_AS_OF, SAMPLE_SIGNALS, STATUS_META, type SignalStatus } from '../lib/fixtures'
import { INSTRUMENTS, type InstrumentId } from '../lib/instruments'

export const Route = createFileRoute('/app/signals')({
  head: () => ({ meta: [{ title: 'Signals · OcheFX Bot' }] }),
  component: SignalsPage,
})

function SignalsPage() {
  const [tab, setTab] = useState<'live' | 'history'>('live')
  const [inst, setInst] = useState<InstrumentId | 'ALL'>('ALL')

  const list = useMemo(
    () =>
      SAMPLE_SIGNALS.filter((s) => tab === 'history' || !s.closedAt).filter(
        (s) => inst === 'ALL' || s.instrument === inst,
      ),
    [tab, inst],
  )

  const stats = useMemo(() => {
    const settled = SAMPLE_SIGNALS.filter((s) => s.closedAt && outcomeR(s) != null)
    const wins = settled.filter((s) => outcomeR(s)! > 0).length
    const totalR = settled.reduce((a, s) => a + outcomeR(s)!, 0)
    return { settled: settled.length, wins, totalR }
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 animate-rise">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">Signal engine</p>
          <h1 className="mt-1 font-display text-4xl text-silver-100">Trading signals</h1>
        </div>
        <SampleBadge />
      </div>
      <SampleBanner />

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-label="Signal outcome summary">
        <Kpi k="Open signals" v={String(SAMPLE_SIGNALS.filter((s) => !s.closedAt).length)} />
        <Kpi k="Closed with result" v={String(stats.settled)} />
        <Kpi k="Win rate (closed)" v={stats.settled ? `${Math.round((stats.wins / stats.settled) * 100)}%` : '—'} />
        <Kpi k="Net result (closed)" v={`${stats.totalR >= 0 ? '+' : ''}${stats.totalR}R`} />
      </section>
      <p className="-mt-3 text-[11px] text-silver-500">
        Statistics cover the {stats.settled} sample signals closed at a target or stop. They describe sample records only and say nothing about real performance;
        meaningful statistics come from the backtesting milestone.
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <div role="tablist" aria-label="Signal list" className="flex rounded-xl border border-white/[0.06] bg-ink-950/60 p-1">
          {(['live', 'history'] as const).map((t) => (
            <button
              key={t}
              role="tab"
              type="button"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${tab === t ? 'bg-gold-400/15 text-gold-200' : 'text-silver-400 hover:text-silver-100'}`}
            >
              {t === 'live' ? 'Open' : 'All history'}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm text-silver-400">
          Instrument
          <select
            value={inst}
            onChange={(e) => setInst(e.target.value as InstrumentId | 'ALL')}
            className="rounded-lg border border-white/10 bg-ink-800 px-3 py-1.5 text-sm text-silver-100 outline-none focus:border-gold-400/50"
          >
            <option value="ALL">All</option>
            {INSTRUMENTS.map((i) => (
              <option key={i.id} value={i.id}>{i.symbol}</option>
            ))}
          </select>
        </label>
      </div>

      {list.length === 0 ? (
        <div className="panel p-10 text-center">
          <h2 className="font-semibold text-silver-100">No signals match these filters</h2>
          <p className="mt-1 text-sm text-silver-500">When the engine finds no valid setup, it publishes nothing rather than forcing a trade.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((s, i) => (
            <SignalCard key={s.id} signal={s} now={SAMPLE_AS_OF} defaultOpen={i === 0} />
          ))}
        </div>
      )}

      <section className="panel p-5" aria-label="Status reference">
        <h2 className="text-sm font-bold uppercase tracking-wider text-silver-200">Signal lifecycle</h2>
        <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {(Object.keys(STATUS_META) as SignalStatus[]).map((k) => (
            <div key={k}>
              <dt className="font-semibold text-silver-100">{STATUS_META[k].label}</dt>
              <dd className="text-xs text-silver-500">{STATUS_META[k].help}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-xs leading-relaxed text-silver-400">
          <strong className="text-silver-200">Confidence methodology.</strong> Confidence is the share of independent confluence checks
          (trend, structure, momentum, volatility and multi-timeframe alignment) that agree with the trade direction. It is a measure of
          agreement between rules, not a probability of profit.
        </p>
      </section>
    </div>
  )
}

function Kpi({ k, v }: { k: string; v: string }) {
  return (
    <div className="panel p-4">
      <div className="text-[10px] uppercase tracking-wider text-silver-500">{k}</div>
      <div className="mt-1 font-mono text-2xl font-semibold text-silver-100">{v}</div>
    </div>
  )
}
