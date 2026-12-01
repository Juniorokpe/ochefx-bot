/** Development roadmap shown in-app. Update `status` as milestones land. */
export type Status = 'done' | 'in-progress' | 'planned'

export type Phase = {
  n: number
  title: string
  status: Status
  goal: string
  items: { label: string; done: boolean }[]
}

export const PHASES: Phase[] = [
  {
    n: 1, title: 'Architecture, branding & PWA', status: 'in-progress',
    goal: 'Branded, installable app shell that works on Android, desktop and tablet.',
    items: [
      { label: 'OcheFX Bot logo, icons, black/gold/silver design system', done: true },
      { label: 'Web app manifest, service worker, maskable + Apple icons', done: true },
      { label: 'Install button (Android / desktop) with iOS instructions', done: true },
      { label: 'Responsive shell: desktop sidebar, mobile bottom tabs', done: true },
      { label: 'Indicator library (EMA, SMA, RSI, MACD, Bollinger, ATR) with unit tests', done: true },
      { label: 'Dashboard, signals and history screens on labelled sample data', done: true },
      { label: 'Postgres schema: users, roles, signals, trades, audit log', done: false },
      { label: 'Accounts: sign-up, login, password recovery, OWNER / ADMIN / USER roles', done: false },
    ],
  },
  {
    n: 2, title: 'Market data & live dashboard', status: 'planned',
    goal: 'Replace sample candles with a real provider; show data age and source on every price.',
    items: [
      { label: 'Server-side provider adapter (key never reaches the browser)', done: false },
      { label: 'Quote + candle cache to respect free-tier limits', done: false },
      { label: '"Delayed" / "Live" / "Stale" labels driven by quote timestamps', done: false },
      { label: 'Volatility (ATR %), spread monitor where bid/ask exists', done: false },
    ],
  },
  {
    n: 3, title: 'Technical analysis & signal engine', status: 'planned',
    goal: 'Scheduled engine that scans XAU/USD first, then XAG, USOIL, BTC, and stores signals with a full lifecycle.',
    items: [
      { label: 'ADX, VWAP, Fibonacci, support/resistance', done: false },
      { label: 'Market structure: swings, BOS, CHOCH, liquidity sweeps, FVG, order blocks', done: false },
      { label: 'Multi-timeframe confirmation (D1 → H4 → H1 → M15)', done: false },
      { label: 'Signal lifecycle tracker (pending → triggered → TP1/2/3 / SL / expired)', done: false },
      { label: 'Strategy parameters editable from the admin dashboard', done: false },
    ],
  },
  {
    n: 4, title: 'AI chart analysis & AI signal generator', status: 'planned',
    goal: 'Vision model reads uploaded charts; generator explains a trade or a NO TRADE decision.',
    items: [
      { label: 'Screenshot upload with instrument / timeframe selection', done: false },
      { label: 'Structured output separating "observed" from "uncertain"', done: false },
      { label: 'Generator combines engine output, volatility and calendar events', done: false },
    ],
  },
  {
    n: 5, title: 'Backtesting & forward testing', status: 'planned',
    goal: 'Prove or disprove the strategy on history before any live money.',
    items: [
      { label: 'Bar-by-bar backtester sharing the live engine code', done: false },
      { label: 'Win rate, profit factor, max drawdown, expectancy, R distribution', done: false },
      { label: 'Spread, commission and slippage modelling', done: false },
      { label: 'Paper-trading account, kept separate from live execution', done: false },
    ],
  },
  {
    n: 6, title: 'MT5 bridge, AutoPilot & AutoCopy', status: 'planned',
    goal: 'Opt-in automated execution through a bridge running beside your MT5 terminal.',
    items: [
      { label: 'Python bridge (MetaTrader5 package) on a Windows PC/VPS, signed requests', done: false },
      { label: 'Risk limits: risk per trade, daily loss, max positions, max trades, sessions', done: false },
      { label: 'Break-even, trailing stop, emergency stop, activity log', done: false },
      { label: 'AutoPilot disabled by default; explicit activation by OWNER', done: false },
    ],
  },
  {
    n: 7, title: 'Journal, account tracker & market intelligence', status: 'planned',
    goal: 'Record every trade and surface the events that move gold, silver, oil and Bitcoin.',
    items: [
      { label: 'Manual and MT5-imported trades, screenshots, notes', done: false },
      { label: 'Equity curve, win rate, drawdown and per-strategy reports', done: false },
      { label: 'Economic calendar, high-impact alerts, correlation matrix, volatility radar', done: false },
    ],
  },
  {
    n: 8, title: 'AI Tutor, learning centre & Pine Script', status: 'planned',
    goal: 'Teach the methods the engine uses and help write TradingView Pine Script v6.',
    items: [
      { label: 'AI Tutor chat', done: false },
      { label: 'Beginner / intermediate / advanced paths, quizzes, chart exercises, glossary', done: false },
      { label: 'Pine Script v6 generator, explainer and error checker', done: false },
    ],
  },
  {
    n: 9, title: 'Security, performance & private deployment', status: 'planned',
    goal: 'Harden and lock down before connecting a live broker account.',
    items: [
      { label: 'Rate limiting, input validation, audit review', done: false },
      { label: 'Site-wide password or invite-only sign-up for private use', done: false },
      { label: 'Backups, end-to-end tests, Lighthouse PWA audit', done: false },
    ],
  },
]

export const FEATURE_MAP: { area: string; reference: string; ochefx: string }[] = [
  { area: 'Signals', reference: 'Published trade ideas with entry, SL and TPs', ochefx: 'Rule-based engine on real data, 9-state lifecycle, confidence = documented rule agreement' },
  { area: 'AI analysis', reference: 'Chart-screenshot analysis', ochefx: 'Vision analysis that labels observed vs. uncertain, never treats a screenshot as live data' },
  { area: 'Signal generator', reference: 'On-demand signal requests', ochefx: 'Engine + AI explanation with an explicit NO TRADE outcome' },
  { area: 'Automation', reference: 'Copy / auto trading', ochefx: 'MT5 bridge AutoPilot with hard risk limits, off by default, emergency stop' },
  { area: 'Testing', reference: 'Performance claims', ochefx: 'Backtests and paper trading with reproducible reports before any live use' },
  { area: 'Journal', reference: 'Trade tracking', ochefx: 'Journal with screenshots, notes, MT5 import and drawdown analytics' },
  { area: 'Education', reference: 'Learning content', ochefx: 'AI Tutor, structured paths, quizzes, glossary, Pine Script assistant' },
  { area: 'Access', reference: 'Paid subscription tiers', ochefx: 'OWNER account with every feature unlocked; ADMIN and USER roles' },
]

export const ARCHITECTURE: { layer: string; choice: string; why: string }[] = [
  { layer: 'Frontend', choice: 'React 19 + TypeScript (TanStack Start), Tailwind', why: 'One TypeScript codebase for UI and server routes; installable PWA; wrappable with Capacitor for Android/iOS later.' },
  { layer: 'Backend API', choice: 'TanStack Start server routes on Netlify', why: 'No separate server to run or pay for. Replaces the suggested FastAPI for the web tier; Python is kept where it is required (MT5).' },
  { layer: 'Database', choice: 'Netlify Database (managed Postgres) + Drizzle ORM', why: 'PostgreSQL as requested, provisioned automatically, migrations in the repo.' },
  { layer: 'Scheduled work', choice: 'Netlify scheduled functions', why: 'Runs the signal scan and lifecycle checks every few minutes without an always-on server.' },
  { layer: 'Caching', choice: 'Postgres cache tables + Netlify Blobs', why: 'Covers quote caching for rate limits without a Redis bill; Redis can be added if tick-level streaming is needed.' },
  { layer: 'Auth', choice: 'Netlify Identity with roles', why: 'Registration, login, password recovery and role claims; OWNER role set on your account.' },
  { layer: 'AI', choice: 'Netlify AI Gateway (vision + text models)', why: 'Chart analysis, tutor and Pine Script help without managing provider keys.' },
  { layer: 'Execution', choice: 'Python bridge using the official MetaTrader5 package', why: 'The MT5 Python API only runs on Windows next to a logged-in terminal, so it lives on your PC or a Windows VPS and talks to the app over signed HTTPS.' },
]

export const PROVIDERS: { name: string; coverage: string; tier: string; note: string }[] = [
  { name: 'Twelve Data', coverage: 'XAU/USD, XAG/USD, WTI, BTC/USD; intraday candles', tier: 'Free tier (daily & per-minute caps); paid plans for more', note: 'Recommended primary feed for the dashboard and engine. Verify limits and real-time vs. delayed status per symbol.' },
  { name: 'Your MT5 broker (via bridge)', coverage: 'Exactly the symbols your broker offers, with bid/ask', tier: 'Free with a broker account (demo works)', note: 'Execution-grade prices and true spread. Used for AutoPilot and spread monitoring.' },
  { name: 'OANDA v20 API', coverage: 'Metals, oil, FX with bid/ask', tier: 'Free with an OANDA account (availability varies by region)', note: 'Good alternative feed if available in your country.' },
  { name: 'Alpha Vantage', coverage: 'FX, crypto, some commodities', tier: 'Very small free daily quota', note: 'Too limited for intraday scanning; fallback only.' },
  { name: 'Binance / Coinbase public APIs', coverage: 'BTC spot', tier: 'Free, no key for public market data', note: 'Real-time BTC; note exchange prices differ slightly from broker CFDs.' },
]

export const DEPENDENCIES: { item: string; needed: string; cost: string }[] = [
  { item: 'Market-data API key (e.g. Twelve Data)', needed: 'Milestone 2', cost: 'Free tier available; paid for higher limits or real-time on some symbols' },
  { item: 'MT5 broker account (demo first)', needed: 'Milestones 5–6', cost: 'Demo free; live account requires your own funds' },
  { item: 'Windows PC or VPS running MT5 + bridge', needed: 'Milestone 6', cost: 'Free on your own PC; a Windows VPS is typically a monthly fee' },
  { item: 'Economic calendar source', needed: 'Milestone 7', cost: 'Free sources exist with limits; reliable APIs are often paid' },
  { item: 'AI usage (chart analysis, tutor)', needed: 'Milestones 4 & 8', cost: 'Billed through Netlify AI credits per use' },
  { item: 'Netlify site password protection', needed: 'Milestone 9 (optional)', cost: 'Requires a paid Netlify plan; invite-only sign-up is a free alternative' },
]
