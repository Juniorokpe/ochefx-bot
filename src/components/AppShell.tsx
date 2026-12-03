import { Link, Outlet, useNavigate } from '@tanstack/react-router'
import { LayoutDashboard, LogOut, Map, Radar, Wifi } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { getSupabase } from '../lib/supabase'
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
  return <span className="font-mono text-xs text-silver-400 tabular">{now ? now.toISOString().slice(11, 19) : '--:--:--'} UTC</span>
}

function OnlineDot() {
  const [online, setOnline] = useState(true)
  useEffect(() => {
    const update = () => setOnline(navigator.onLine)
    update()
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => { window.removeEventListener('online', update); window.removeEventListener('offline', update) }
  }, [])
  return <span className={`flex items-center gap-1.5 text-xs ${online ? 'text-silver-400' : 'text-bear'}`}><Wifi className="h-3.5 w-3.5" /> {online ? 'Online' : 'Offline'}</span>
}

export function AppShell() {
  const navigate = useNavigate()
  const [user, setUser] = useState<User | null>(null)
  const [checkingSession, setCheckingSession] = useState(true)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    const supabase = getSupabase()
    if (!supabase) {
      setAuthError('Supabase is not configured. Check the Netlify environment variables, then redeploy.')
      setCheckingSession(false)
      return
    }
    let active = true
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return
      if (error) setAuthError(error.message)
      setUser(data.session?.user ?? null)
      setCheckingSession(false)
      if (!data.session) void navigate({ to: '/login' })
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (!session) void navigate({ to: '/login' })
    })
    return () => { active = false; listener.subscription.unsubscribe() }
  }, [navigate])

  async function signOut() {
    const supabase = getSupabase()
    if (!supabase) return
    const { error } = await supabase.auth.signOut()
    if (error) setAuthError(error.message)
    else void navigate({ to: '/login' })
  }

  if (checkingSession || !user) {
    return <main className="flex min-h-dvh items-center justify-center bg-ink-900 px-5 text-center"><div className="panel max-w-sm p-6"><div className="mb-4 flex justify-center"><Logo /></div><p className="text-sm text-silver-400">{checkingSession ? 'Checking your secure session…' : authError || 'Redirecting to sign in…'}</p>{!checkingSession && authError && <Link to="/login" className="btn-gold mt-5">Go to sign in</Link>}</div></main>
  }

  return (
    <div className="min-h-dvh bg-ink-900 lg:grid lg:grid-cols-[232px_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-white/[0.05] bg-ink-950/70 p-5 lg:flex">
        <Link to="/" aria-label="OcheFX Bot home"><Logo /></Link>
        <nav className="mt-10 flex flex-col gap-1" aria-label="Main">
          {NAV.map((n) => <Link key={n.to} to={n.to} activeOptions={{ exact: n.exact }} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-silver-400 transition hover:bg-white/[0.04] hover:text-silver-100" activeProps={{ className: '!bg-gold-400/10 !text-gold-200 ring-1 ring-gold-400/20' }}><n.icon className="h-4 w-4" />{n.label}</Link>)}
        </nav>
        <div className="mt-auto space-y-3"><InstallButton className="w-full" /><p className="text-[11px] leading-relaxed text-silver-500">Trading involves substantial risk. Signals are analysis, not financial advice, and never guarantee profit.</p></div>
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-white/[0.05] bg-ink-900/85 px-4 py-3 backdrop-blur-xl lg:px-8">
          <Link to="/" className="lg:hidden" aria-label="OcheFX Bot home"><Logo /></Link>
          <span className="hidden text-sm text-silver-400 lg:block">Intelligent Trading. <span className="text-silver-200">Smarter Decisions.</span></span>
          <div className="flex min-w-0 items-center gap-3"><OnlineDot /><span className="hidden max-w-36 truncate text-xs text-silver-400 sm:inline">{user.email}</span><UtcClock /><button type="button" onClick={signOut} className="btn-ghost !px-3 !py-2" title="Sign out"><LogOut className="h-4 w-4" /><span className="hidden sm:inline">Sign out</span></button></div>
        </header>
        {authError && <p role="alert" className="mx-4 mt-3 rounded-lg border border-bear/25 bg-bear/10 p-3 text-xs text-red-200 lg:mx-8">{authError}</p>}
        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 pb-28 pt-6 lg:px-8 lg:pb-12"><Outlet /></main>
      </div>
      <nav aria-label="Main" className="pb-safe fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-white/[0.06] bg-ink-950/95 px-2 pt-2 backdrop-blur-xl lg:hidden">
        {NAV.map((n) => <Link key={n.to} to={n.to} activeOptions={{ exact: n.exact }} className="flex flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] font-medium text-silver-500" activeProps={{ className: '!text-gold-300' }}><n.icon className="h-5 w-5" />{n.label}</Link>)}
      </nav>
    </div>
  )
}