import type { ChartData, MarketDashboardData } from './types';

// Sample/demo data only. Replace with your own API response (see README).
// No personal watchlists, account data, credentials, or private notes are included.
const closes = (base: number, drift: number) =>
  Array.from({ length: 40 }, (_, i) => Number((base + i * drift + Math.sin(i / 3) * base * 0.012).toFixed(2)));

// Deterministic sample OHLCV (40 sessions) so the fallback renders the same
// candlestick + EMA10/20 + volume chart as live pipeline data.
const chart = (base: number, drift: number, triggerAt?: number): ChartData => {
  const c = closes(base, drift);
  const o = c.map((x, i) => Number(((i ? c[i - 1] : x * 0.995) * (1 + Math.sin(i / 2.3) * 0.004)).toFixed(2)));
  const h = c.map((x, i) => Number((Math.max(x, o[i]) * 1.008).toFixed(2)));
  const l = c.map((x, i) => Number((Math.min(x, o[i]) * 0.992).toFixed(2)));
  const v = c.map((_, i) => Math.round(400000 * (1 + Math.abs(Math.sin(i / 3))) * (i === triggerAt ? 5 : 1)));
  const ema = (period: number) => { const k = 2 / (period + 1); let prev = c[0];
    return c.map((x, i) => { prev = i === 0 ? x : x * k + prev * (1 - k); return Number(prev.toFixed(2)); }); };
  return { o, h, l, c, v, e10: ema(10), e20: ema(20), t: triggerAt ?? null, tc: null, d0: '2026-10-23', d1: '2026-12-18' };
};

export const sampleData: Record<'US' | 'IN', MarketDashboardData> = {
  US: {
    code: 'US', label: 'United States', currency: '$', sessionDate: '2026-12-18', status: 'FINAL',
    schedule: 'Mon–Fri · 09:00 / 12:30 / 16:45 ET', regime: 'SELECTIVE',
    breadthBullet: 'Net new highs positive and up/down ratio above 3x, but participation above the 50-day average remains below 40%.',
    breadth: [
      { date: '12-14', netHighsLows: -120, up4: 90, down4: 210, pctAbove50: 31, pctAbove200: 36, advancePct: 34, upVolumeShare: 28, equalWeightGap: -1.2 },
      { date: '12-15', netHighsLows: -80, up4: 120, down4: 160, pctAbove50: 33, pctAbove200: 37, advancePct: 42, upVolumeShare: 39, equalWeightGap: -0.9 },
      { date: '12-16', netHighsLows: -35, up4: 180, down4: 110, pctAbove50: 35, pctAbove200: 38, advancePct: 55, upVolumeShare: 57, equalWeightGap: -0.6 },
      { date: '12-17', netHighsLows: 37, up4: 412, down4: 16, pctAbove50: 36, pctAbove200: 39, advancePct: 83, upVolumeShare: 88, equalWeightGap: 0.4 },
      { date: '12-18', netHighsLows: 35, up4: 267, down4: 88, pctAbove50: 38.4, pctAbove200: 39.3, advancePct: 65.6, upVolumeShare: 71, equalWeightGap: -1.64 },
    ],
    indexes: [
      { name: 'S&P 500', level: 7301.33, todayPct: 1.46, fiveDayPct: 3.33, trend: 'Up', dailyPct: [-1.11, -1.27, 1.1, 3.3, 1.46], chart: chart(6900, 10) },
      { name: 'Nasdaq Composite', level: 24888.18, todayPct: 1.92, fiveDayPct: 5.51, trend: 'Up', dailyPct: [-1.37, -0.83, 1.98, 4.45, 1.92], chart: chart(23200, 42) },
    ],
    groups: [
      { name: 'Computer Hardware', fiveDayPct: 17.9, todayPct: 0.3, breadth: '31/44 advancing', drivers: [
        { ticker: 'DEMO1', name: 'Sample driver', price: 142.5, dayPct: 1.2, fiveDayPct: 19.3, contribution: 3.04, adrPct: 5.6, chart: chart(112, 0.75) },
        { ticker: 'DEMO2', name: 'Sample driver', price: 86.2, dayPct: 0.8, fiveDayPct: 16.4, contribution: 2.74, adrPct: 7.6, chart: chart(70, 0.4) },
      ]},
      { name: 'Electrical Equipment', fiveDayPct: 11.3, todayPct: 0.95, breadth: '38/56 advancing', drivers: [
        { ticker: 'DEMO3', name: 'Sample driver', price: 54.9, dayPct: 0.5, fiveDayPct: 14.1, contribution: 1.61, adrPct: 5.6, chart: chart(45, 0.25) },
      ]},
    ],
    sips: [
      { ticker: 'SIPX', name: 'Sample SIP', price: 112.4, dayPct: 1.7, triggerDate: '2026-12-16', triggerPrice: 104.2, gapPct: 12.4, grade: 'A82', stage: 'SIP · day 2/5', catalyst: 'Sample catalyst: earnings beat with raised guidance after a long sideways base.', chart: chart(88, 0.62) },
    ],
    confirmedEps: [
      { ticker: 'EPXX', name: 'Sample Confirmed EP', price: 54.8, dayPct: 2.4, triggerDate: '2026-12-09', triggerPrice: 52.1, gapPct: 15.2, grade: 'B77', stage: 'Confirmed EP · day 7', catalyst: 'Sample catalyst: results and outlook changed the growth trajectory.', ema20: 49.3, chart: chart(42, 0.32) },
    ],
    watchlist: [
      { ticker: 'WCHX', name: 'Sample Watchlist', price: 88.1, dayPct: 0.8, triggerDate: '—', triggerPrice: 90, gapPct: 0, grade: '—', stage: 'Watchlist', catalyst: 'Sample watchlist row. Add your own symbols through your data source.', chart: chart(80, 0.2) },
    ],
    archive: [
      { ticker: 'SIPX', triggerDate: '2026-12-16', status: 'SIP', grade: 'A82', plus1: '+4.2%', plus5: '—', plus20: '—' },
      { ticker: 'EPXX', triggerDate: '2026-12-09', status: 'Confirmed', grade: 'B77', plus1: '-1.1%', plus5: '+3.8%', plus20: '—' },
    ],
  },
  IN: {
    code: 'IN', label: 'India', currency: '₹', sessionDate: '2026-12-18', status: 'FINAL',
    schedule: 'Mon–Fri · 09:20 / 12:30 / 16:15 IST', regime: 'SELECTIVE',
    breadthBullet: 'Net new highs positive with improving advance share; equal-weight names still lag cap-weight indexes.',
    breadth: [
      { date: '12-17', netHighsLows: -19, up4: 54, down4: 72, pctAbove50: 44, pctAbove200: 46, advancePct: 43, upVolumeShare: 41, equalWeightGap: -0.7 },
      { date: '12-18', netHighsLows: 37, up4: 86, down4: 31, pctAbove50: 47.1, pctAbove200: 47.7, advancePct: 50, upVolumeShare: 63, equalWeightGap: -0.45 },
    ],
    indexes: [
      { name: 'Nifty 50', level: 25774.7, todayPct: 0.45, fiveDayPct: 0.14, trend: 'Chop', dailyPct: [-0.4, 0.2, -0.1, 0.3, 0.45], chart: chart(25200, 14) },
      { name: 'Nifty Next 50', level: 68120.5, todayPct: 0.12, fiveDayPct: -0.3, trend: 'Chop', dailyPct: [-0.6, 0.1, -0.2, 0.25, 0.12], chart: chart(66800, 33) },
    ],
    groups: [
      { name: 'Pharma', fiveDayPct: 5.05, todayPct: 1.1, breadth: 'Advancing majority', drivers: [
        { ticker: 'DEMO4', name: 'Sample driver', price: 812, dayPct: 0.9, fiveDayPct: 6.2, contribution: 0.84, adrPct: 2.4, chart: chart(740, 1.8) },
      ]},
      { name: 'Healthcare', fiveDayPct: 4.96, todayPct: 0.9, breadth: 'Advancing majority', drivers: [
        { ticker: 'DEMO5', name: 'Sample driver', price: 430, dayPct: 0.6, fiveDayPct: 5.4, contribution: 0.61, adrPct: 2.8, chart: chart(398, 0.8) },
      ]},
    ],
    sips: [
      { ticker: 'INSIP', name: 'Sample India SIP', price: 642.5, dayPct: -1.2, triggerDate: '2026-12-17', triggerPrice: 649.85, gapPct: 8.9, grade: 'B68', stage: 'SIP · day 1/5', catalyst: 'Sample catalyst: order win / approval after a long base.', chart: chart(560, 2.1) },
    ],
    confirmedEps: [],
    watchlist: [
      { ticker: 'INWCH', name: 'Sample India Watchlist', price: 1320, dayPct: 1.9, triggerDate: '—', triggerPrice: 1350, gapPct: 0, grade: '—', stage: 'Watchlist', catalyst: 'Sample watchlist row. Add your own symbols through your data source.', chart: chart(1240, 2.0) },
    ],
    archive: [
      { ticker: 'INSIP', triggerDate: '2026-12-17', status: 'SIP', grade: 'B68', plus1: '-1.1%', plus5: '—', plus20: '—' },
    ],
  },
};
