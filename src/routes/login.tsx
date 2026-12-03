import { useState } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { LockKeyhole, Mail, LogIn, UserPlus } from 'lucide-react'
import { getSupabase } from '../lib/supabase'
import { Logo } from '../components/Logo'

export const Route = createFileRoute('/login')({
  component: LoginPage,
})

function LoginPage() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    const supabase = getSupabase()

    if (!supabase) {
      setMessage('Authentication is not configured. Please check the app settings.')
      setLoading(false)
      return
    }

    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        })

        if (error) throw error

        if (data.session) {
          void navigate({ to: '/app' })
        } else {
          setMessage('Account created. Check your email to confirm your address before signing in.')
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (error) throw error

        void navigate({ to: '/app' })
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-ink-900 px-5 py-10">
      <div className="panel w-full max-w-md p-7">
        <div className="mb-8 flex justify-center">
          <Link to="/"><Logo /></Link>
        </div>

        <h1 className="text-center text-2xl font-semibold text-silver-100">
          {mode === 'signin' ? 'Welcome back' : 'Create your account'}
        </h1>

        <p className="mt-2 text-center text-sm text-silver-400">
          {mode === 'signin'
            ? 'Sign in to access your OcheFX dashboard.'
            : 'Join OcheFX Bot and start your trading journey.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <label className="block">
            <span className="mb-2 block text-sm text-silver-300">Email address</span>
            <span className="flex items-center gap-3 rounded-xl border border-white/10 bg-ink-950 px-4">
              <Mail className="h-4 w-4 text-silver-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-transparent py-3 text-sm text-white outline-none"
              />
            </span>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm text-silver-300">Password</span>
            <span className="flex items-center gap-3 rounded-xl border border-white/10 bg-ink-950 px-4">
              <LockKeyhole className="h-4 w-4 text-silver-500" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full bg-transparent py-3 text-sm text-white outline-none"
              />
            </span>
          </label>

          {message && (
            <p role="alert" className="rounded-lg border border-white/10 bg-white/[0.04] p-3 text-sm text-silver-300">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-gold flex w-full items-center justify-center gap-2 disabled:opacity-50"
          >
            {mode === 'signin' ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
            {loading ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-silver-400">
          {mode === 'signin' ? "Don't have an account?" : 'Already have an account?'}
          {' '}
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'signin' ? 'signup' : 'signin')
              setMessage('')
            }}
            className="font-semibold text-gold-300 hover:text-gold-200"
          >
            {mode === 'signin' ? 'Create one' : 'Sign in'}
          </button>
        </p>

        <p className="mt-7 text-center text-xs text-silver-500">
          <Link to="/" className="hover:text-gold-300">Return to homepage</Link>
        </p>
      </div>
    </main>
  )
}