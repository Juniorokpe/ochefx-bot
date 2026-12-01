import { createFileRoute } from '@tanstack/react-router'
import { CheckCircle2, Circle, CircleDot } from 'lucide-react'
import { ARCHITECTURE, DEPENDENCIES, FEATURE_MAP, PHASES, PROVIDERS } from '../lib/roadmap'

export const Route = createFileRoute('/app/roadmap')({
  head: () => ({ meta: [{ title: 'Roadmap · OcheFX Bot' }] }),
  component: RoadmapPage,
})

function RoadmapPage() {
  const total = PHASES.flatMap((p) => p.items).length
  const done = PHASES.flatMap((p) => p.items).filter((i) => i.done).length
  return (
    <div className="space-y-10">
      <header className="animate-rise">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">Build plan</p>
        <h1 className="mt-1 font-display text-4xl text-silver-100">Development roadmap</h1>
        <p className="mt-2 max-w-2xl text-sm text-silver-400">
          Nine milestones from app shell to private deployment. Each one ships working code and tests before the next begins.
        </p>
        <div className="mt-4 max-w-md">
          <div className="flex justify-between text-xs text-silver-400">
            <span>Checklist progress</span>
            <span className="font-mono">{done}/{total}</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/[0.05]">
            <div className="h-full rounded-full bg-gradient-to-r from-gold-600 to-gold-200" style={{ width: `${(done / total) * 100}%` }} />
          </div>
        </div>
      </header>

      <section aria-labelledby="phases">
        <h2 id="phases" className="mb-4 text-sm font-bold uppercase tracking-wider text-silver-200">Milestones</h2>
        <ol className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {PHASES.map((p) => (
            <li key={p.n} className={`panel p-5 ${p.status === 'in-progress' ? '!border-gold-400/30' : ''}`}>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-gold-300">PHASE {p.n}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                    p.status === 'done' ? 'bg-bull/15 text-bull' : p.status === 'in-progress' ? 'bg-gold-400/15 text-gold-200' : 'bg-white/[0.05] text-silver-400'
                  }`}
                >
                  {p.status === 'in-progress' ? 'In progress' : p.status}
                </span>
              </div>
              <h3 className="mt-2 font-semibold text-silver-100">{p.title}</h3>
              <p className="mt-1 text-xs text-silver-500">{p.goal}</p>
              <ul className="mt-3 space-y-1.5">
                {p.items.map((i) => (
                  <li key={i.label} className="flex gap-2 text-[13px]">
                    {i.done ? (
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-bull" aria-label="Done" />
                    ) : p.status === 'in-progress' ? (
                      <CircleDot className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-300" aria-label="Next" />
                    ) : (
                      <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-silver-500" aria-label="Planned" />
                    )}
                    <span className={i.done ? 'text-silver-300' : 'text-silver-400'}>{i.label}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <Table
        id="features"
        title="Feature map"
        caption="Reference-platform capabilities and how OcheFX Bot approaches each"
        head={['Area', 'Typical signal platform', 'OcheFX Bot']}
        rows={FEATURE_MAP.map((f) => [f.area, f.reference, f.ochefx])}
      />
      <Table
        id="arch"
        title="Architecture"
        caption="Selected technology for each layer and the reason"
        head={['Layer', 'Choice', 'Why']}
        rows={ARCHITECTURE.map((a) => [a.layer, a.choice, a.why])}
      />
      <Table
        id="providers"
        title="Market-data providers compared"
        caption="Candidate market-data sources, coverage and cost tier. Limits change; verify current terms before subscribing."
        head={['Provider', 'Coverage', 'Cost tier', 'Assessment']}
        rows={PROVIDERS.map((p) => [p.name, p.coverage, p.tier, p.note])}
      />
      <Table
        id="deps"
        title="External services you will need"
        caption="Credentials, accounts and paid services required by later milestones"
        head={['Requirement', 'Needed for', 'Cost']}
        rows={DEPENDENCIES.map((d) => [d.item, d.needed, d.cost])}
      />
    </div>
  )
}

function Table({ id, title, caption, head, rows }: { id: string; title: string; caption: string; head: string[]; rows: string[][] }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="mb-3 text-sm font-bold uppercase tracking-wider text-silver-200">{title}</h2>
      <div className="panel overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <caption className="px-4 pt-3 text-left text-xs text-silver-500">{caption}</caption>
          <thead>
            <tr className="border-b border-white/[0.06]">
              {head.map((h) => (
                <th key={h} scope="col" className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-silver-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r[0]} className="border-b border-white/[0.03] last:border-0">
                {r.map((c, i) =>
                  i === 0 ? (
                    <th key={i} scope="row" className="px-4 py-3 align-top font-semibold text-silver-100">{c}</th>
                  ) : (
                    <td key={i} className="px-4 py-3 align-top text-silver-400">{c}</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
