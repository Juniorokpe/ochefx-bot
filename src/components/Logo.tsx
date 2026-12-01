import { useId } from 'react'

export function LogoMark({ className = 'h-8 w-8' }: { className?: string }) {
  // unique gradient id: a duplicate id inside a hidden (display:none) copy breaks the visible one
  const gid = `lg-gold-${useId().replace(/:/g, '')}`
  return (
    <svg viewBox="0 0 512 512" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F6E3A1" />
          <stop offset="0.45" stopColor="#D4AF37" />
          <stop offset="1" stopColor="#8C6A1C" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="112" fill="#111114" />
      <circle cx="256" cy="256" r="168" fill="none" stroke={`url(#${gid})`} strokeWidth="30" />
      <g fill={`url(#${gid})`}>
        <rect x="178" y="250" width="34" height="86" rx="6" />
        <rect x="191" y="226" width="8" height="134" rx="4" />
        <rect x="239" y="206" width="34" height="96" rx="6" />
        <rect x="252" y="178" width="8" height="150" rx="4" />
        <rect x="300" y="160" width="34" height="104" rx="6" />
        <rect x="313" y="134" width="8" height="150" rx="4" />
      </g>
      <path d="M150 352 L230 286 L282 316 L372 214" fill="none" stroke="#C9CCD1" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M340 206 L376 210 L372 246" fill="none" stroke="#C9CCD1" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark />
      {!compact && (
        <span className="leading-none">
          <span className="block text-[15px] font-extrabold tracking-tight text-silver-100">
            OcheFX <span className="gold-text">Bot</span>
          </span>
          <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-[0.22em] text-silver-400">
            by OcheFX
          </span>
        </span>
      )}
    </span>
  )
}
