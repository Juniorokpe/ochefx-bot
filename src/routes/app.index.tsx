import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowRight, Gauge, Globe2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { CandleChart } from '../components/CandleChart'
import { SampleBadge, SampleBanner } from '../components/SampleBadge'
import { SignalCard } from '../components/SignalCard'
import { Sparkline } from '../components/Sparkline'
import {
  getSampleCandles,
  getSampleQuote,
  SAMPLE_SERIES_LENGTH,
  SAMPLE_AS_OF,
  SAMPLE_SIGNALS,
} from '../lib/fixtures'
import { confluence, ema } from '../lib/indicators'
import {
  formatPct,
  formatPrice,
  getInstrument,
  INSTRUMENTS,
  TIMEFRAMES,
  type InstrumentId,
  type Timeframe,
} from '../lib/instruments'
import { cfdMarketOpen, sessionStates, type SessionState } from '../lib/sessions'

export const Route = createFileRoute('/app/')({
  head: () => ({ meta: [{ title: 'Dashboard · OcheFX Bot' }] }),
  component: DashboardPage,
})

function DashboardPage() {
  const [selected, setSelected] = useState<InstrumentId>('XAUUSD')
  const [tf, setTf] = useState<Timeframe>('H1')
  const inst = getInstrument(selected)
  const candles = useMemo(() => getSampleCandles(selected, tf, SAMPLE_SERIES_LENGTH), [selected, tf])
  const closes = candles.map((c) => c.close)
  const conf = useMemo(() => confluence(getSampleCandles(selected, tf, 160)), [selected, tf])
  const quotes = useMemo(() => INSTRUMENTS.map((i) => getSampleQuote(i.id)), [])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 animate-rise">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">Command centre</p>
          <h1 className="mt-1 font-display text-4xl text-silver-100">Markets overview</h1>
        </div>
        <SampleBadge />
      </div>
      <SampleBanner />

      {/* Market watch */}
      <section aria-label="Market watch" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {quotes.map((q, idx) => {
          const i = getInstrument(q.id)
          const up = q.changePct >= 0
          const active = q.id === selected
          return (
            <button
              key={q.id}
              type="button"
              aria-pressed={active}
              onClick={() => setSelected(q.id)}
              style={{ animationDelay: `${idx * 60}ms` }}
              className={`panel animate-rise p-4 text-left transition ${active ? '!border-gold-400/40 ring-1 ring-gold-400/20' : 'hover:border-white/15'}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-silver-100">{i.symbol}</div>
                  <div className="text-[11px] text-silver-500">{i.name}</div>
                </div>
                <span className={`font-mono text-xs ${up ? 'text-bull' : 'text-bear'}`}>{formatPct(q.changePct)}</span>
              </div>
              <div className="mt-3 font-mono text-xl font-semibold text-silver-100 tabular sm:text-2xl">
                {formatPrice(q.bid, i.digits)}
              </div>
              <Sparkline values={q.spark} up={up} className="mt-2 h-8 w-full" />
              <div className="mt-2 hidden grid-cols-3 gap-1 font-mono text-[10.5px] text-silver-500 sm:grid">
                <span>Bid <b className="font-medium text-silver-300">{formatPrice(q.bid, i.digits)}</b></span>
                <span>Ask <b className="font-medium text-silver-300">{formatPrice(q.ask, i.digits)}</b></span>
                <span>Spr <b className="font-medium text-silver-300">{Math.round(q.spread / i.pointSize)}</b></span>
              </div>
            </button>
          )
        })}
      </section>

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        {/* Chart */}
        <section className="panel overflow-hidden" aria-label={`${inst.symbol} chart`}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.05] px-4 py-3">
            <div className="flex items-baseline gap-3">
              <h2 className="text-lg font-bold text-silver-100">{inst.symbol}</h2>
              <span className="text-xs text-silver-500">{inst.name} · {inst.assetClass}</span>
            </div>
            <div role="tablist" aria-label="Timeframe" className="flex rounded-lg border border-white/[0.06] bg-ink-950/60 p-0.5">
              {TIMEFRAMES.map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={tf === t.id}
                  type="button"
                  onClick={() => setTf(t.id)}
                  className={`rounded-md px-3 py-1 font-mono text-xs transition ${tf === t.id ? 'bg-gold-400/15 text-gold-200' : 'text-silver-400 hover:text-silver-100'}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <div className="px-1 pt-2">
            <CandleChart
              ariaLabel={`${inst.symbol} ${tf} sample candlestick chart with EMA 20 and EMA 50`}
              candles={candles}
              digits={inst.digits}
              height={360}
              overlays={[
                { values: ema(closes, 20), color: '#e0c158', label: 'EMA 20' },
                { values: ema(closes, 50), color: '#a4a8af', label: 'EMA 50' },
              ]}
            />
          </div>
        </section>

        {/* Confluence */}
        <section className="panel p-5" aria-label="Confluence preview">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-silver-200">
              <Gauge className="h-4 w-4 text-gold-300" /> Confluence
            </h2>
            <span className="font-mono text-xs text-silver-500">{inst.symbol} · {tf}</span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div
              className={`text-2xl font-extrabold ${conf.decision === 'BUY bias' ? 'text-bull' : conf.decision === 'SELL bias' ? 'text-bear' : 'text-silver-300'}`}
            >
              {conf.decision}
            </div>
            <div className="text-right">
              <div className="font-mono text-lg text-silver-100">{conf.confidence}%</div>
              <div className="text-[10px] uppercase tracking-wider text-silver-500">agreement</div>
            </div>
          </div>
          <ul className="mt-4 divide-y divide-white/[0.04]">
            {conf.factors.map((f) => (
              <li key={f.name} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <div>
                  <div className="text-silver-200">{f.name}</div>
                  <div className="text-[11px] text-silver-500">{f.detail}</div>
                </div>
                <span
                  className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${f.vote === 'bull' ? 'bg-bull/15 text-bull' : f.vote === 'bear' ? 'bg-bear/15 text-bear' : 'bg-white/[0.05] text-silver-400'}`}
                >
                  {f.vote}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-3 rounded-lg bg-white/[0.02] p-3 text-[11px] leading-relaxed text-silver-400">
            ATR(14): <span className="font-mono text-silver-200">{formatPrice(conf.atr, inst.digits)}</span> ({conf.atrPct.toFixed(2)}% of price).
            A bias needs at least 4 of 5 checks agreeing; otherwise the answer is NO TRADE. Calculated on sample candles.
          </div>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-[340px_1fr]">
        <Sessions />
        <section aria-label="Latest signals">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-silver-200">Latest signals</h2>
            <Link to="/app/signals" className="flex items-center gap-1 text-xs font-semibold text-gold-300 hover:text-gold-100">
              All signals <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {SAMPLE_SIGNALS.filter((s) => ['active', 'triggered', 'pending', 'tp1'].includes(s.status))
              .slice(0, 3)
              .map((s) => (
                <SignalCard key={s.id} signal={s} now={SAMPLE_AS_OF} />
              ))}
          </div>
        </section>
      </div>
    </div>
  )
}

function Sessions() {
  const [states, setStates] = useState<SessionState[] | null>(null)
  const [cfdOpen, setCfdOpen] = useState<boolean | null>(null)
  useEffect(() => {
    const tick = () => {
      const now = new Date()
      setStates(sessionStates(now))
      setCfdOpen(cfdMarketOpen(now))
    }
    tick()
    const t = setInterval(tick, 30_000)
    return () => clearInterval(t)
  }, [])

  return (
    <section className="panel p-5" aria-label="Trading sessions">
      <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-silver-200">
        <Globe2 className="h-4 w-4 text-gold-300" /> Sessions
      </h2>
      <p className="mt-1 text-[11px] text-silver-500">Live clock from your device time.</p>
      {!states ? (
        <p role="status" className="mt-4 text-sm text-silver-500">Loading session clock…</p>
      ) : (
        <>
          <ul className="mt-4 space-y-2.5">
            {states.map((s) => (
              <li key={s.name} className="flex items-center justify-between rounded-lg bg-white/[0.02] px-3 py-2.5">
                <div className="flex items-center gap-2.5">
                  <span className={`h-2 w-2 rounded-full ${s.open ? 'animate-pulse-dot bg-bull' : 'bg-silver-500/50'}`} />
                  <div>
                    <div className="text-sm font-semibold text-silver-100">{s.name}</div>
                    <div className="font-mono text-[11px] text-silver-500">{s.localTime} local</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-xs font-semibold ${s.open ? 'text-bull' : 'text-silver-400'}`}>{s.open ? 'Open' : 'Closed'}</div>
                  {s.minutesToChange != null && (
                    <div className="text-[11px] text-silver-500">
                      {s.open ? 'closes' : 'opens'} in {Math.floor(s.minutesToChange / 60)}h {s.minutesToChange % 60}m
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[11px] text-silver-400">
            Metals &amp; oil CFDs: <span className={cfdOpen ? 'text-bull' : 'text-bear'}>{cfdOpen ? 'trading' : 'weekend close'}</span> · BTC trades 24/7
          </p>
        </>
      )}
    </section>
  )
}
