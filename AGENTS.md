# OcheFX Bot

Trading-intelligence PWA for XAU/USD (first), XAG/USD, USOIL and BTC/USD. TanStack Start + React 19 + TypeScript + Tailwind 4, deployed on Netlify. Roadmap and status: `src/lib/roadmap.ts` (rendered at `/app/roadmap`).

## Layout
- `src/routes/index.tsx` landing; `src/routes/app.tsx` app shell layout; `app.index.tsx` dashboard; `app.signals.tsx` signals/history; `app.roadmap.tsx` roadmap.
- `src/lib/instruments.ts` instrument + timeframe registry (add markets here).
- `src/lib/indicators.ts` pure indicator math + 5-vote confluence (bias needs ≥4/5, else NO TRADE).
- `src/lib/sessions.ts` session clock from device time via Intl time zones.
- `src/lib/fixtures.ts` **the only sample-data module** (seeded random walk + sample signals). `IS_SAMPLE` drives the "Sample data" labels. Replace with provider/DB data in milestones 2–3; never present it as live.
- `src/components/` Logo, CandleChart (SVG), SignalCard, StatusPill, Sparkline, SampleBadge, InstallButton, AppShell.
- `public/manifest.webmanifest`, `public/sw.js` (never caches `/api/*`), `public/icons/` (generated from `logo.svg` with rsvg-convert).

## Rules
- Never fabricate live prices; label data source and age. Never claim profitability without backtest results.
- Secrets only in server code. AutoPilot off by default.
- SVG gradient ids must be unique per instance (`useId`) — duplicates inside a hidden copy break visible ones.
- Browser APIs only in effects/handlers (SSR).

## Commands
`npm run dev`, `npm run typecheck` (after dev generates `routeTree.gen.ts`), `npm test`, `npm run test:browser` (needs a build; waits for hydration before clicking).
