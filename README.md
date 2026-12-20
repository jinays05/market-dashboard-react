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
- No buy/sell signals and no per-stock daily commentary.

Not investment advice.
