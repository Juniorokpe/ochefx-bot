# OcheFX Bot

**Intelligent Trading. Smarter Decisions.**

OcheFX Bot is a trading-intelligence web app for XAU/USD (gold first), XAG/USD, USOIL and BTC/USD. It is a Progressive Web App (PWA), so you can install it on Android straight from the browser without an app store.

> **Current status: Milestone 1 (app shell, branding, PWA, indicator library).** All prices, candles and signals are clearly labelled **sample data**. The live market feed, database, accounts, signal engine, AI tools, backtesting and MT5 AutoPilot come in later milestones. See `/app/roadmap` in the app for the full checklist.

## Requirements (Windows)

1. **Node.js 24 LTS**: download from https://nodejs.org and run the installer.
2. **Git for Windows**: https://git-scm.com/download/win
3. **VS Code**: https://code.visualstudio.com (recommended extensions: ESLint, Prettier, Tailwind CSS IntelliSense).
4. **pnpm**: open PowerShell and run:
   ```powershell
   corepack enable
   corepack prepare pnpm@latest --activate
   ```

## Install and run

```powershell
git clone <your-repo-url> ochefx-bot
cd ochefx-bot
pnpm install
pnpm dev
```

Open http://localhost:3000. The dashboard is at http://localhost:3000/app.

To test with Netlify features locally (later milestones need this for the database and AI):

```powershell
npm install -g netlify-cli
netlify login
netlify link
netlify dev
```

## Tests

```powershell
pnpm typecheck        # run `pnpm dev` once first so the route types are generated
pnpm test             # unit tests (indicators, sessions, sample-data consistency)
pnpm build
npx playwright install chromium
pnpm test:browser     # end-to-end at 390px and 1440px, plus PWA manifest/service worker
```

## Install on Android

1. Open the deployed HTTPS site in Chrome.
2. Tap **Install app** in OcheFX Bot, or Chrome's ⋮ menu → **Install app** / **Add to Home screen**.
3. The app opens full-screen from your home screen, starting at the dashboard.

On iPhone, use Safari → Share → **Add to Home Screen**.

## Deployment

The site deploys to Netlify from the `main` branch with HTTPS. For private use:

- **Free:** invite-only sign-up with Netlify Identity (Milestone 1, accounts step) so only accounts you approve can sign in.
- **Paid Netlify plans:** site-wide password protection in the Netlify project settings.

## Project structure

```
public/            manifest, service worker, icons (generated from icons/logo.svg)
src/routes/        pages: landing (/), app shell (/app), dashboard, signals, roadmap
src/components/    logo, SVG candlestick chart, signal card, install button, shell
src/lib/           instruments registry, indicator math, session clock, sample fixtures, roadmap
tests/             Playwright end-to-end tests
```

## External services still required

| Requirement | Needed for | Cost |
|---|---|---|
| Market-data API key (Twelve Data recommended) | Live prices and the signal engine | Free tier; paid for higher limits |
| MT5 broker account (demo first) | Forward testing and AutoPilot | Demo free |
| Windows PC or VPS running MT5 + the Python bridge | AutoPilot and AutoCopy | Free on your PC; a VPS costs a monthly fee |
| Economic calendar source | Market intelligence | Free options are limited |
| AI usage | Chart analysis, tutor, Pine Script | Netlify AI credits per use |

## Risk notice

Trading leveraged products carries a high risk of loss. OcheFX Bot provides analysis and tools, not financial advice. No signal or AI output guarantees profit.
