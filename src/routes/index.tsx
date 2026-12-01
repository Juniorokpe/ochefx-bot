import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowRight, Bot, BrainCircuit, FlaskConical, GraduationCap, LineChart, NotebookPen, ShieldCheck } from 'lucide-react'
import { CandleChart } from '../components/CandleChart'
import { InstallButton } from '../components/InstallButton'
import { Logo } from '../components/Logo'
import { SampleBadge } from '../components/SampleBadge'
import { getSampleCandles, SAMPLE_SERIES_LENGTH } from '../lib/fixtures'
import { ema } from '../lib/indicators'
import { INSTRUMENTS } from '../lib/instruments'

export const Route = createFileRoute('/')({ component: Landing })

const FEATURES = [
  { icon: LineChart, title: 'Rule-based signal engine', body: 'EMA trend, market structure, liquidity and volatility checks must agree before a signal is published. Otherwise: NO TRADE.' },
  { icon: BrainCircuit, title: 'AI chart analysis', body: 'Upload a TradingView screenshot and get support, resistance and structure, with observations kept apart from predictions.' },
  { icon: FlaskConical, title: 'Backtest before you trust', body: 'Win rate, profit factor, drawdown and expectancy on historical data, including spread and slippage, then paper trading.' },
  { icon: Bot, title: 'AutoPilot for MT5', body: 'Opt-in execution through a bridge beside your MetaTrader 5 terminal, with daily loss limits and an emergency stop.' },
  { icon: NotebookPen, title: 'Trading journal', body: 'Every trade, screenshot and note in one place, with equity curves and per-strategy statistics.' },
  { icon: GraduationCap, title: 'Learning centre', body: 'AI Tutor, structured paths, quizzes, glossary and a Pine Script v6 assistant.' },
]

function Landing() {
  const candles = getSampleCandles('XAUUSD', 'H1', SAMPLE_SERIES_LENGTH)
  const closes = candles.map((c) => c.close)
  return (
    <div className="relative min-h-dvh overflow-hidden bg-ink-900">
      <div className="grid-bg pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-gold-400/[0.07] blur-3xl" />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
        <Link to="/app" className="btn-ghost !px-4 !py-2">
          Open app <ArrowRight className="h-4 w-4" />
        </Link>
      </header>

      <main className="relative z-10">
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-10 lg:grid-cols-[1.05fr_1fr] lg:pt-16">
          <div className="animate-rise">
            <p className="inline-flex items-center gap-2 rounded-full border border-gold-400/25 bg-gold-400/[0.06] px-3 py-1 text-xs font-semibold text-gold-200">
              Gold first · XAU/USD · XAG/USD · USOIL · BTC/USD
            </p>
            <h1 className="mt-6 font-display text-5xl leading-[1.02] text-silver-100 sm:text-6xl lg:text-7xl">
              Intelligent Trading.
              <br />
              <span className="gold-text gold-text-animated italic">Smarter Decisions.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-silver-400">
              OcheFX Bot is a private trading desk for your phone and desktop. It analyses the market with documented rules,
              explains every setup, and says so plainly when there is no trade to take.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/app" className="btn-gold">
                Enter dashboard <ArrowRight className="h-4 w-4" />
              </Link>
              <InstallButton />
            </div>
            <p className="mt-4 text-xs text-silver-500">No app store needed. Install straight from your Android browser.</p>
          </div>

          <div className="panel relative animate-rise overflow-hidden p-1 [animation-delay:150ms]">
            <div className="flex items-center justify-between px-4 pb-1 pt-3">
              <div>
                <div className="font-semibold text-silver-100">XAU/USD · 1H</div>
                <div className="text-[11px] text-silver-500">EMA 20 / EMA 50</div>
              </div>
              <SampleBadge />
            </div>
            <CandleChart
              ariaLabel="Sample gold candlestick chart"
              candles={candles}
              digits={2}
              height={300}
              overlays={[
                { values: ema(closes, 20), color: '#e0c158', label: 'EMA 20' },
                { values: ema(closes, 50), color: '#a4a8af', label: 'EMA 50' },
              ]}
            />
          </div>
        </section>

        <div className="hairline-gold mx-auto max-w-6xl" />

        <section className="mx-auto max-w-6xl px-5 py-16" aria-labelledby="features">
          <h2 id="features" className="font-display text-4xl text-silver-100">One desk. Every tool.</h2>
          <p className="mt-2 max-w-xl text-silver-400">Built in milestones, each tested before the next. Follow progress on the in-app roadmap.</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <article key={f.title} className="panel group p-6 transition hover:-translate-y-0.5 hover:border-gold-400/25">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gold-400/10 text-gold-300 ring-1 ring-gold-400/20">
                  <f.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-semibold text-silver-100">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-silver-400">{f.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-16" aria-labelledby="markets">
          <h2 id="markets" className="text-sm font-bold uppercase tracking-wider text-silver-300">Launch markets</h2>
          <ol className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {INSTRUMENTS.map((i) => (
              <li key={i.id} className="panel p-4">
                <span className="font-mono text-xs text-gold-300">0{i.priority}</span>
                <div className="mt-1 font-semibold text-silver-100">{i.symbol}</div>
                <div className="text-xs text-silver-500">{i.name}</div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-20">
          <div className="panel flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
            <ShieldCheck className="h-8 w-8 shrink-0 text-gold-300" />
            <p className="text-sm leading-relaxed text-silver-400">
              <strong className="text-silver-100">Risk notice.</strong> Trading leveraged products such as gold, oil and crypto CFDs carries a high
              risk of loss. OcheFX Bot provides analysis and tools, not financial advice. No signal, AI output or automated system guarantees profit.
              Automated trading is off by default and must be switched on explicitly.
            </p>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/[0.05] py-6 text-center text-xs text-silver-500">
        © OcheFX · OcheFX Bot
      </footer>
    </div>
  )
}
