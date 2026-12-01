import { Link, Outlet } from '@tanstack/react-router'
import { LayoutDashboard, Map, Radar, Wifi } from 'lucide-react'
import { useEffect, useState } from 'react'
import { InstallButton } from './InstallButton'
import { Logo } from './Logo'

const NAV = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { to: '/app/signals', label: 'Signals', icon: Radar, exact: false },
  { to: '/app/roadmap', label: 'Roadmap', icon: Map, exact: false },
] as const

function UtcClock() {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    setNow(new Date())
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return (
    <span className="font-mono text-xs text-silver-400 tabular">
      {now ? now.toISOString().slice(11, 19) : '--:--:--'} UTC
    </span>
  )
}

function OnlineDot() {
  const [online, setOnline] = useState(true)
  useEffect(() => {
    const update = () => setOnline(navigator.onLine)
    update()
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])
  return (
    <span className={`flex items-center gap-1.5 text-xs ${online ? 'text-silver-400' : 'text-bear'}`}>
      <Wifi className="h-3.5 w-3.5" /> {online ? 'Online' : 'Offline'}
    </span>
  )
}

export function AppShell() {
  return (
    <div className="min-h-dvh bg-ink-900 lg:grid lg:grid-cols-[232px_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-white/[0.05] bg-ink-950/70 p-5 lg:flex">
        <Link to="/" aria-label="OcheFX Bot home">
          <Logo />
        </Link>
        <nav className="mt-10 flex flex-col gap-1" aria-label="Main">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.exact }}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-silver-400 transition hover:bg-white/[0.04] hover:text-silver-100"
              activeProps={{ className: '!bg-gold-400/10 !text-gold-200 ring-1 ring-gold-400/20' }}
            >
              <n.icon className="h-4 w-4" />
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto space-y-3">
          <InstallButton className="w-full" />
          <p className="text-[11px] leading-relaxed text-silver-500">
            Trading involves substantial risk. Signals are analysis, not financial advice, and never guarantee profit.
          </p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-white/[0.05] bg-ink-900/85 px-4 py-3 backdrop-blur-xl lg:px-8">
          <Link to="/" className="lg:hidden" aria-label="OcheFX Bot home">
            <Logo />
          </Link>
          <span className="hidden text-sm text-silver-400 lg:block">
            Intelligent Trading. <span className="text-silver-200">Smarter Decisions.</span>
          </span>
          <div className="flex items-center gap-4">
            <OnlineDot />
            <UtcClock />
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 pb-28 pt-6 lg:px-8 lg:pb-12">
          <Outlet />
        </main>
      </div>

      <nav
        aria-label="Main"
        className="pb-safe fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-white/[0.06] bg-ink-950/95 px-2 pt-2 backdrop-blur-xl lg:hidden"
      >
        {NAV.map((n) => (
          <Link
            key={n.to}
            to={n.to}
            activeOptions={{ exact: n.exact }}
            className="flex flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] font-medium text-silver-500"
            activeProps={{ className: '!text-gold-300' }}
          >
            <n.icon className="h-5 w-5" />
            {n.label}
          </Link>
        ))}
      </nav>
    </div>
  )
}
