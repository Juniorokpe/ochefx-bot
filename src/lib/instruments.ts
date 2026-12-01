/**
 * Instrument registry. Add new forex pairs, indices or crypto here —
 * every screen reads from this list.
 */
export type InstrumentId = 'XAUUSD' | 'XAGUSD' | 'USOIL' | 'BTCUSD'

export type Instrument = {
  id: InstrumentId
  symbol: string
  name: string
  assetClass: 'Metal' | 'Energy' | 'Crypto'
  digits: number
  /** Price unit used for spread display (e.g. 0.01 for gold cents). */
  pointSize: number
  priority: number
}

export const INSTRUMENTS: Instrument[] = [
  { id: 'XAUUSD', symbol: 'XAU/USD', name: 'Gold', assetClass: 'Metal', digits: 2, pointSize: 0.01, priority: 1 },
  { id: 'XAGUSD', symbol: 'XAG/USD', name: 'Silver', assetClass: 'Metal', digits: 3, pointSize: 0.001, priority: 2 },
  { id: 'USOIL', symbol: 'USOIL', name: 'WTI Crude Oil', assetClass: 'Energy', digits: 2, pointSize: 0.01, priority: 3 },
  { id: 'BTCUSD', symbol: 'BTC/USD', name: 'Bitcoin', assetClass: 'Crypto', digits: 1, pointSize: 0.1, priority: 4 },
]

export const getInstrument = (id: InstrumentId) =>
  INSTRUMENTS.find((i) => i.id === id)!

export type Timeframe = 'M15' | 'H1' | 'H4' | 'D1'
export const TIMEFRAMES: { id: Timeframe; minutes: number; label: string }[] = [
  { id: 'M15', minutes: 15, label: '15m' },
  { id: 'H1', minutes: 60, label: '1H' },
  { id: 'H4', minutes: 240, label: '4H' },
  { id: 'D1', minutes: 1440, label: '1D' },
]

export function formatPrice(value: number, digits: number) {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}

export function formatPct(value: number) {
  const sign = value > 0 ? '+' : ''
  return `${sign}${value.toFixed(2)}%`
}
