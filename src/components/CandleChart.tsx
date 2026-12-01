import { useEffect, useMemo, useRef, useState } from 'react'
import type { Candle } from '../lib/indicators'
import { formatPrice } from '../lib/instruments'

export type Level = { price: number; label: string; color: string; dashed?: boolean }
export type Overlay = { values: number[]; color: string; label: string }

type Props = {
  candles: Candle[]
  digits: number
  height?: number
  overlays?: Overlay[]
  levels?: Level[]
  ariaLabel: string
}

const AXIS_W = 64
const PAD_TOP = 12
const PAD_BOTTOM = 22

export function CandleChart({ candles, digits, height = 320, overlays = [], levels = [], ariaLabel }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(800)
  const [hover, setHover] = useState<number | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(280, entry.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const geo = useMemo(() => {
    const prices = candles.flatMap((c) => [c.high, c.low]).concat(levels.map((l) => l.price))
    let min = Math.min(...prices)
    let max = Math.max(...prices)
    const pad = (max - min) * 0.06 || 1
    min -= pad
    max += pad
    const plotW = width - AXIS_W
    const plotH = height - PAD_TOP - PAD_BOTTOM
    const step = plotW / candles.length
    const y = (p: number) => PAD_TOP + ((max - p) / (max - min)) * plotH
    const x = (i: number) => i * step + step / 2
    const ticks = Array.from({ length: 5 }, (_, i) => min + ((max - min) * (i + 0.5)) / 5)
    return { min, max, plotW, plotH, step, x, y, ticks }
  }, [candles, levels, width, height])

  const { x, y, step, plotW, ticks } = geo
  const bodyW = Math.max(1.5, step * 0.62)
  const hc = hover != null ? candles[hover] : candles[candles.length - 1]
  const lastClose = candles[candles.length - 1]?.close ?? 0

  const timeLabels = useMemo(() => {
    const n = Math.min(5, candles.length)
    return Array.from({ length: n }, (_, k) => Math.floor(((k + 0.5) / n) * candles.length))
  }, [candles.length])

  const fmtTime = (t: number) => {
    const d = new Date(t)
    return `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')} ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`
  }

  return (
    <div ref={ref} className="relative w-full select-none">
      <div className="pointer-events-none absolute left-2 top-1 z-10 flex flex-wrap gap-x-3 font-mono text-[11px] text-silver-400">
        {hc && (
          <>
            <span>O <b className="font-medium text-silver-200">{formatPrice(hc.open, digits)}</b></span>
            <span>H <b className="font-medium text-silver-200">{formatPrice(hc.high, digits)}</b></span>
            <span>L <b className="font-medium text-silver-200">{formatPrice(hc.low, digits)}</b></span>
            <span>C <b className={`font-medium ${hc.close >= hc.open ? 'text-bull' : 'text-bear'}`}>{formatPrice(hc.close, digits)}</b></span>
          </>
        )}
        {overlays.map((o) => (
          <span key={o.label} style={{ color: o.color }}>{o.label}</span>
        ))}
      </div>
      <svg
        width={width}
        height={height}
        role="img"
        aria-label={ariaLabel}
        className="block"
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          const i = Math.floor((e.clientX - r.left) / step)
          setHover(i >= 0 && i < candles.length ? i : null)
        }}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={0} x2={plotW} y1={y(t)} y2={y(t)} stroke="rgba(255,255,255,0.05)" />
            <text x={plotW + 8} y={y(t) + 4} className="fill-silver-500 font-mono text-[10px]">
              {formatPrice(t, digits)}
            </text>
          </g>
        ))}
        {timeLabels.map((i) => (
          <text key={i} x={x(i)} y={height - 6} textAnchor="middle" className="fill-silver-500 font-mono text-[10px]">
            {fmtTime(candles[i].time)}
          </text>
        ))}

        {candles.map((c, i) => {
          const up = c.close >= c.open
          const color = up ? 'var(--color-bull)' : 'var(--color-bear)'
          const top = y(Math.max(c.open, c.close))
          const bh = Math.max(1, Math.abs(y(c.open) - y(c.close)))
          return (
            <g key={c.time} opacity={hover == null || hover === i ? 1 : 0.55}>
              <line x1={x(i)} x2={x(i)} y1={y(c.high)} y2={y(c.low)} stroke={color} strokeWidth={1} />
              <rect x={x(i) - bodyW / 2} y={top} width={bodyW} height={bh} fill={color} rx={0.8} />
            </g>
          )
        })}

        {overlays.map((o) => {
          const d = o.values
            .map((v, i) => (Number.isNaN(v) ? null : `${x(i)},${y(v)}`))
            .filter(Boolean)
            .join(' ')
          return <polyline key={o.label} points={d} fill="none" stroke={o.color} strokeWidth={1.5} opacity={0.9} />
        })}

        {levels.map((l) => (
          <g key={l.label}>
            <line x1={0} x2={plotW} y1={y(l.price)} y2={y(l.price)} stroke={l.color} strokeDasharray={l.dashed ? '4 4' : undefined} strokeWidth={1} opacity={0.9} />
            <rect x={plotW + 2} y={y(l.price) - 8} width={AXIS_W - 4} height={16} rx={3} fill={l.color} />
            <text x={plotW + 6} y={y(l.price) + 4} className="fill-ink-900 font-mono text-[9.5px] font-semibold">
              {l.label}
            </text>
          </g>
        ))}

        <g>
          <line x1={0} x2={plotW} y1={y(lastClose)} y2={y(lastClose)} stroke="var(--color-gold-400)" strokeDasharray="2 3" opacity={0.6} />
          <rect x={plotW + 2} y={y(lastClose) - 8} width={AXIS_W - 4} height={16} rx={3} fill="var(--color-gold-400)" />
          <text x={plotW + 6} y={y(lastClose) + 4} className="fill-ink-900 font-mono text-[10px] font-bold">
            {formatPrice(lastClose, digits)}
          </text>
        </g>

        {hover != null && (
          <line x1={x(hover)} x2={x(hover)} y1={PAD_TOP} y2={height - PAD_BOTTOM} stroke="rgba(255,255,255,0.2)" strokeDasharray="3 3" />
        )}
      </svg>
    </div>
  )
}
