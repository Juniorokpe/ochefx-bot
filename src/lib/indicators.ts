/**
 * Pure technical-indicator functions. These are the same building blocks the
 * signal engine (roadmap milestone 3) uses on live data. Arrays are aligned to
 * the input; positions without enough history are NaN.
 */
export type Candle = {
  time: number // epoch ms, candle open
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export function sma(values: number[], period: number): number[] {
  const out = new Array<number>(values.length).fill(NaN)
  let sum = 0
  for (let i = 0; i < values.length; i++) {
    sum += values[i]
    if (i >= period) sum -= values[i - period]
    if (i >= period - 1) out[i] = sum / period
  }
  return out
}

export function ema(values: number[], period: number): number[] {
  const out = new Array<number>(values.length).fill(NaN)
  if (values.length < period) return out
  const k = 2 / (period + 1)
  let prev = values.slice(0, period).reduce((a, b) => a + b, 0) / period
  out[period - 1] = prev
  for (let i = period; i < values.length; i++) {
    prev = values[i] * k + prev * (1 - k)
    out[i] = prev
  }
  return out
}

/** Wilder's RSI. */
export function rsi(values: number[], period = 14): number[] {
  const out = new Array<number>(values.length).fill(NaN)
  if (values.length <= period) return out
  let gain = 0
  let loss = 0
  for (let i = 1; i <= period; i++) {
    const d = values[i] - values[i - 1]
    if (d >= 0) gain += d
    else loss -= d
  }
  gain /= period
  loss /= period
  out[period] = loss === 0 ? 100 : 100 - 100 / (1 + gain / loss)
  for (let i = period + 1; i < values.length; i++) {
    const d = values[i] - values[i - 1]
    gain = (gain * (period - 1) + Math.max(d, 0)) / period
    loss = (loss * (period - 1) + Math.max(-d, 0)) / period
    out[i] = loss === 0 ? 100 : 100 - 100 / (1 + gain / loss)
  }
  return out
}

/** Wilder's Average True Range. */
export function atr(candles: Candle[], period = 14): number[] {
  const out = new Array<number>(candles.length).fill(NaN)
  if (candles.length <= period) return out
  const tr = candles.map((c, i) =>
    i === 0
      ? c.high - c.low
      : Math.max(
          c.high - c.low,
          Math.abs(c.high - candles[i - 1].close),
          Math.abs(c.low - candles[i - 1].close),
        ),
  )
  let prev = tr.slice(1, period + 1).reduce((a, b) => a + b, 0) / period
  out[period] = prev
  for (let i = period + 1; i < candles.length; i++) {
    prev = (prev * (period - 1) + tr[i]) / period
    out[i] = prev
  }
  return out
}

export function macd(values: number[], fast = 12, slow = 26, signal = 9) {
  const f = ema(values, fast)
  const s = ema(values, slow)
  const line = values.map((_, i) => f[i] - s[i])
  const firstValid = line.findIndex((v) => !Number.isNaN(v))
  const sig = new Array<number>(values.length).fill(NaN)
  if (firstValid >= 0) {
    const tail = ema(line.slice(firstValid), signal)
    tail.forEach((v, i) => (sig[firstValid + i] = v))
  }
  const hist = line.map((v, i) => v - sig[i])
  return { line, signal: sig, hist }
}

export function bollinger(values: number[], period = 20, mult = 2) {
  const mid = sma(values, period)
  const upper = new Array<number>(values.length).fill(NaN)
  const lower = new Array<number>(values.length).fill(NaN)
  for (let i = period - 1; i < values.length; i++) {
    const slice = values.slice(i - period + 1, i + 1)
    const sd = Math.sqrt(
      slice.reduce((a, v) => a + (v - mid[i]) ** 2, 0) / period,
    )
    upper[i] = mid[i] + mult * sd
    lower[i] = mid[i] - mult * sd
  }
  return { mid, upper, lower }
}

export const last = (arr: number[]) => arr[arr.length - 1]

export type Vote = 'bull' | 'bear' | 'neutral'
export type ConfluenceFactor = { name: string; detail: string; vote: Vote }
export type Confluence = {
  factors: ConfluenceFactor[]
  bullVotes: number
  bearVotes: number
  /** 0–100: share of factors agreeing with the dominant side. */
  confidence: number
  decision: 'BUY bias' | 'SELL bias' | 'NO TRADE'
  atr: number
  atrPct: number
}

/**
 * Confluence preview. Five independent checks each cast one vote; a bias
 * is only reported when at least 4 of 5 agree, otherwise NO TRADE.
 * Milestone 3 extends this with ADX, VWAP, structure (BOS/CHOCH),
 * liquidity sweeps, FVGs, order blocks and multi-timeframe confirmation.
 */
export function confluence(candles: Candle[]): Confluence {
  const closes = candles.map((c) => c.close)
  const price = last(closes)
  const e20 = last(ema(closes, 20))
  const e50 = last(ema(closes, 50))
  const r = last(rsi(closes, 14))
  const m = macd(closes)
  const h = last(m.hist)
  const bb = bollinger(closes, 20, 2)
  const a = last(atr(candles, 14))

  const factors: ConfluenceFactor[] = [
    {
      name: 'EMA trend (20/50)',
      detail: `EMA20 ${e20 > e50 ? 'above' : 'below'} EMA50`,
      vote: e20 > e50 ? 'bull' : e20 < e50 ? 'bear' : 'neutral',
    },
    {
      name: 'Price vs EMA20',
      detail: `Close ${price > e20 ? 'above' : 'below'} EMA20`,
      vote: price > e20 ? 'bull' : price < e20 ? 'bear' : 'neutral',
    },
    {
      name: 'RSI (14)',
      detail: `${r.toFixed(1)} — ${r > 70 ? 'overbought, no chase' : r < 30 ? 'oversold, no chase' : r >= 52 ? 'bullish momentum' : r <= 48 ? 'bearish momentum' : 'flat'}`,
      vote: r >= 52 && r <= 70 ? 'bull' : r <= 48 && r >= 30 ? 'bear' : 'neutral',
    },
    {
      name: 'MACD histogram',
      detail: `${h >= 0 ? '+' : ''}${h.toFixed(3)}`,
      vote: h > 0 ? 'bull' : h < 0 ? 'bear' : 'neutral',
    },
    {
      name: 'Bollinger position',
      detail:
        price > last(bb.mid) ? 'Upper half of band' : 'Lower half of band',
      vote: price > last(bb.mid) ? 'bull' : price < last(bb.mid) ? 'bear' : 'neutral',
    },
  ]
  const bullVotes = factors.filter((f) => f.vote === 'bull').length
  const bearVotes = factors.filter((f) => f.vote === 'bear').length
  const top = Math.max(bullVotes, bearVotes)
  const decision =
    top >= 4 ? (bullVotes > bearVotes ? 'BUY bias' : 'SELL bias') : 'NO TRADE'
  return {
    factors,
    bullVotes,
    bearVotes,
    confidence: Math.round((top / factors.length) * 100),
    decision,
    atr: a,
    atrPct: (a / price) * 100,
  }
}
