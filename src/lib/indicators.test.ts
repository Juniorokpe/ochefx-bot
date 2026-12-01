import { describe, expect, it } from 'vitest'
import { atr, confluence, ema, rsi, sma, type Candle } from './indicators'
import { getSampleCandles, riskReward, SAMPLE_SIGNALS } from './fixtures'
import { sessionStates } from './sessions'

describe('indicators', () => {
  it('computes SMA and EMA with NaN warm-up', () => {
    expect(sma([1, 2, 3, 4, 5], 3).slice(2)).toEqual([2, 3, 4])
    const e = ema([1, 2, 3, 4, 5], 3)
    expect(Number.isNaN(e[1])).toBe(true)
    expect(e[2]).toBe(2)
    expect(e[4]).toBeCloseTo(4)
  })

  it('RSI is 100 for a strictly rising series and bounded otherwise', () => {
    const up = Array.from({ length: 30 }, (_, i) => i)
    expect(rsi(up, 14).at(-1)).toBe(100)
    const c = getSampleCandles('XAUUSD', 'H1').map((x) => x.close)
    const r = rsi(c, 14).at(-1)!
    expect(r).toBeGreaterThan(0)
    expect(r).toBeLessThan(100)
  })

  it('ATR equals the constant range of identical candles', () => {
    const candles: Candle[] = Array.from({ length: 20 }, (_, i) => ({
      time: i, open: 10, high: 11, low: 9, close: 10, volume: 1,
    }))
    expect(atr(candles, 14).at(-1)).toBeCloseTo(2)
  })

  it('confluence only reports a bias with 4+ agreeing votes', () => {
    const c = confluence(getSampleCandles('XAUUSD', 'H4'))
    const top = Math.max(c.bullVotes, c.bearVotes)
    if (top < 4) expect(c.decision).toBe('NO TRADE')
    else expect(c.decision).not.toBe('NO TRADE')
    expect(c.factors).toHaveLength(5)
  })
})

describe('sample signals', () => {
  it('places targets at 1R/2R/3R so final R:R is 3', () => {
    for (const s of SAMPLE_SIGNALS) expect(riskReward(s)).toBeCloseTo(3)
  })
})

describe('sessions', () => {
  it('opens London at 09:00 local on a weekday', () => {
    const london = sessionStates(new Date('2026-11-18T09:00:00Z')).find(
      (s) => s.name === 'London',
    )!
    expect(london.open).toBe(true)
    const weekend = sessionStates(new Date('2026-11-21T12:00:00Z'))
    expect(weekend.every((s) => !s.open)).toBe(true)
  })
})

describe('sample quote consistency', () => {
  it('quote bid/ask straddle the last close of the 1H chart series', async () => {
    const { getSampleQuote, SAMPLE_SERIES_LENGTH } = await import('./fixtures')
    const q = getSampleQuote('XAUUSD')
    const lastClose = getSampleCandles('XAUUSD', 'H1', SAMPLE_SERIES_LENGTH).at(-1)!.close
    expect((q.bid + q.ask) / 2).toBeCloseTo(lastClose, 6)
    expect(q.ask).toBeGreaterThan(q.bid)
  })
})
