# Market Dashboard (React)

Mobile-first React + TypeScript dashboard for US / India market breadth, leading groups, Stocks in Play (SIP), Confirmed EP tracking, watchlist, and follow-through archive.

## Privacy / secrets

- This repository contains **sample/demo data only**.
- No personal watchlists, account data, passwords, API keys, tokens, or private notes are included.
- Never put API keys in frontend code or `VITE_*` variables — anything shipped to the browser is public. Fetch market data from your own backend and expose only the JSON the UI needs.
- `.env` files are git-ignored; see `.env.example`.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Data model

Sample data lives in `src/data.ts` and follows `src/types.ts`
(`MarketDashboardData`). Replace it with a fetch to your own API that returns
the same shape for `US` and `IN`.

Rules reflected in the UI:

- Daily names are **Stocks in Play (SIP)**; **EP (confirmed)** only after
  5 good sessions.
- Confirmed EPs are tracked until the first close below the 20-day EMA.
- Breadth section is verdict + one bullet + 5-session bar charts.
- Leading-group drivers are contribution-ranked.
- Every stock surface (leading-group drivers, SIP — open by default, Confirmed EP, special/watchlist, indexes) has a 40-session candlestick chart with EMA10/EMA20, volume pane, and SIP/EP markers; pipeline emits OHLCV `chart` series and `convert.py` passes them through.
- No buy/sell signals and no per-stock daily commentary.

Not investment advice.

## GitHub Actions refresh + Pages

- `.github/workflows/refresh.yml` — scheduled US (09:00/12:30/16:45/18:45 ET) and India (09:20/10:30/12:30/15:45/17:30 IST) runs: SIP scan, breadth, special/close, finalize. `scripts/gate.py` picks the slot (DST-aware) and applies the holiday guard: on a closed day it publishes nothing and keeps the prior session (no empty snapshot). Half days are labelled in `scripts/holidays.py` (US early close 13:00 ET; India has no scheduled half days, Muhurat/special sessions do not advance SIP counts). SIP day counts advance on trading sessions only (pipeline is session-based).
- `scripts/pipeline.py` — public sources only: Yahoo Finance via yfinance (prices), Wikipedia S&P 500/400/600 + NSE Nifty 500 (universes), Google News RSS (catalyst headlines). Writes `data/US.json` / `data/IN.json`; `scripts/convert.py` converts to `public/data/*.json`, which the React app fetches, falling back to sample data if absent.
- `.github/workflows/deploy.yml` — builds and deploys to GitHub Pages on every push to `main` (data commits included). Enable once: Settings → Pages → Source: GitHub Actions. Note: Pages on a private repo needs a paid plan; otherwise make the repo public (it contains no personal data/secrets) or keep it private without Pages.
- Manual run: Actions → Refresh dashboard data → Run workflow (market/phase, optional demo synthetic data).

### Limits vs the Muse-app jobs

- Muse jobs used Finviz (US intraday provisional), Stage2Stocks/Stockbee (US evening finals, ~3,100-stock universe, ≥4% on rising volume ≥100k), and TradingView/NSE checks for India (~1,400 liquid names). Those need manual/licensed access, so GitHub uses yfinance on S&P 500+400+600 (~1,470) and Nifty 500 — breadth counts and regime will differ from the Muse dashboard (e.g. Dec 18 US: DEFEND here vs SELECTIVE there).
- Catalyst = best date-matched Google News headline; RSS gaps can screen out real SIPs (undercount) and headlines are not verified press releases/SEC filings.
- Contribution uses dollar-volume weight as a market-cap proxy. yfinance/Wikipedia/NSE/Google News are unofficial sources — personal use, not licensed for redistribution/sale.
- Actions cron can drift/delay; a failed run keeps prior data (check the Actions tab). No alerting is configured.
