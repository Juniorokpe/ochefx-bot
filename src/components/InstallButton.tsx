import { Download, Check, Smartphone } from 'lucide-react'
import { useEffect, useState } from 'react'

type PromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

/**
 * Real PWA install trigger. Chrome/Edge on Android and desktop fire
 * `beforeinstallprompt`; other browsers get manual instructions.
 */
export function InstallButton({ className = '' }: { className?: string }) {
  const [evt, setEvt] = useState<PromptEvent | null>(null)
  const [installed, setInstalled] = useState(false)
  const [help, setHelp] = useState(false)

  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches) setInstalled(true)
    const onPrompt = (e: Event) => {
      e.preventDefault()
      setEvt(e as PromptEvent)
    }
    const onInstalled = () => setInstalled(true)
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  if (installed)
    return (
      <span className={`btn-ghost cursor-default ${className}`}>
        <Check className="h-4 w-4 text-bull" /> Installed
      </span>
    )

  return (
    <div className="relative inline-block">
      <button
        type="button"
        className={`btn-ghost ${className}`}
        onClick={async () => {
          if (evt) {
            await evt.prompt()
            const { outcome } = await evt.userChoice
            if (outcome === 'accepted') setInstalled(true)
            setEvt(null)
          } else setHelp((v) => !v)
        }}
      >
        <Download className="h-4 w-4" /> Install app
      </button>
      {help && (
        <div role="dialog" aria-label="How to install" className="panel absolute left-0 top-full z-30 mt-2 w-72 p-4 text-left text-xs leading-relaxed text-silver-300">
          <p className="mb-2 flex items-center gap-2 font-semibold text-silver-100">
            <Smartphone className="h-4 w-4 text-gold-300" /> Install OcheFX Bot
          </p>
          <p><strong className="text-silver-100">Android (Chrome):</strong> tap ⋮ menu → <em>Install app</em> or <em>Add to Home screen</em>.</p>
          <p className="mt-1.5"><strong className="text-silver-100">iPhone (Safari):</strong> tap Share → <em>Add to Home Screen</em>.</p>
          <p className="mt-1.5"><strong className="text-silver-100">Desktop:</strong> click the install icon in the address bar.</p>
        </div>
      )}
    </div>
  )
}
