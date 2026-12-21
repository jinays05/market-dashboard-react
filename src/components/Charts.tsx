import type { ChartData } from '../types';

export function BarChart({ title, values, format }: { title: string; values: number[]; format?: (n: number) => string }) {
  const max = Math.max(...values.map(Math.abs), 1);
  const fmt = format ?? ((n: number) => String(n));
  return (
    <div className="mini-card">
      <div className="mini-title">{title}</div>
      <div className="bars" aria-label={title}>
        {values.map((v, i) => (
          <div className="bar-wrap" key={i} title={fmt(v)}>
            <div className={v >= 0 ? 'bar pos' : 'bar neg'} style={{ height: `${Math.max(8, (Math.abs(v) / max) * 56)}px` }} />
            <span>{fmt(v)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const finite = (xs?: (number | null)[]) => (xs ?? []).map((x) => (typeof x === 'number' && Number.isFinite(x) ? x : NaN));

/** 40-session candlestick chart: OHLC candles, EMA10/EMA20, volume pane,
 *  SIP trigger / EP-confirmed markers when present in the window. */
export function CandleChart({ chart, currency = '', label = 'stock' }: { chart?: ChartData; currency?: string; label?: string }) {
  if (!chart || !chart.c?.length) {
    return <p className="muted small chart-empty">Chart data arrives with the next refresh.</p>;
  }
  const o = finite(chart.o), h = finite(chart.h), l = finite(chart.l), c = finite(chart.c);
  const v = finite(chart.v), e10 = finite(chart.e10), e20 = finite(chart.e20);
  const n = c.length;
  const lows = l.filter(Number.isFinite), highs = h.filter(Number.isFinite);
  if (!lows.length || !highs.length) return <p className="muted small chart-empty">Chart data unavailable.</p>;
  let min = Math.min(...lows, ...e20.filter(Number.isFinite));
  let max = Math.max(...highs, ...e10.filter(Number.isFinite));
  const pad = (max - min || max * 0.02 || 1) * 0.06;
  min -= pad; max += pad;

  const W = 360, H = 228, L = 6, R = 52, T = 20, priceH = 142, volTop = 172, volH = 36;
  const plotW = W - L - R;
  const step = plotW / n;
  const bodyW = Math.max(2, Math.min(7, step * 0.68));
  const x = (i: number) => L + step * (i + 0.5);
  const y = (p: number) => T + ((max - p) / (max - min)) * priceH;
  const vmax = Math.max(...v.filter(Number.isFinite), 1);
  const line = (xs: number[]) =>
    xs.map((p, i) => (Number.isFinite(p) ? `${x(i).toFixed(1)},${y(p).toFixed(1)}` : '')).filter(Boolean).join(' ');
  const fmtPx = (p: number) => `${currency}${p.toLocaleString(undefined, { maximumFractionDigits: p < 20 ? 2 : p < 1000 ? 1 : 0 })}`;
  const last = c[n - 1];
  const marker = (idx: number | null | undefined, text: string, color: string) =>
    idx != null && idx >= 0 && idx < n ? (
      <g key={text}>
        <line x1={x(idx)} x2={x(idx)} y1={T} y2={volTop + volH} stroke={color} strokeDasharray="3 3" strokeWidth="1" />
        <text x={Math.min(x(idx) + 3, W - R - 34)} y={T + 9} fill={color} fontSize="10" fontWeight="700">{text}</text>
      </g>
    ) : null;

  return (
    <figure className="candle-wrap">
      <svg className="candle" viewBox={`0 0 ${W} ${H}`} role="img"
        aria-label={`${label} candlestick chart, ${n} sessions, EMA 10 and EMA 20, volume`}>
        <text x={L} y={12} fill="#7aa2c9" fontSize="11">EMA10 {Number.isFinite(e10[n - 1]) ? fmtPx(e10[n - 1]) : '—'}</text>
        <text x={L + 118} y={12} fill="#c9a86a" fontSize="11">EMA20 {Number.isFinite(e20[n - 1]) ? fmtPx(e20[n - 1]) : '—'}</text>
        <text x={W - R + 4} y={y(max - pad) + 4} fill="#9fb0bd" fontSize="10">{fmtPx(max - pad)}</text>
        <text x={W - R + 4} y={y(last) + 4} fill="#e6ebef" fontSize="10" fontWeight="700">{fmtPx(last)}</text>
        <text x={W - R + 4} y={y(min + pad) + 4} fill="#9fb0bd" fontSize="10">{fmtPx(min + pad)}</text>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1={L} x2={W - R} y1={T + priceH * f} y2={T + priceH * f} stroke="#263242" strokeWidth="0.6" />
        ))}
        {c.map((close, i) => {
          if (![o[i], h[i], l[i], close].every(Number.isFinite)) return null;
          const up = close >= o[i];
          const col = up ? '#7fa68a' : '#c07a7a';
          const top = y(Math.max(o[i], close)), bot = y(Math.min(o[i], close));
          return (
            <g key={i}>
              <title>{`O ${o[i]} H ${h[i]} L ${l[i]} C ${close} Vol ${v[i] ?? 0}`}</title>
              <line x1={x(i)} x2={x(i)} y1={y(h[i])} y2={y(l[i])} stroke={col} strokeWidth="1" />
              <rect x={x(i) - bodyW / 2} y={top} width={bodyW} height={Math.max(1.4, bot - top)} fill={col} rx="0.6" />
              {Number.isFinite(v[i]) && v[i] > 0 ? (
                <rect x={x(i) - bodyW / 2} y={volTop + volH - (v[i] / vmax) * volH}
                  width={bodyW} height={(v[i] / vmax) * volH} fill={col} opacity="0.55" />
              ) : null}
            </g>
          );
        })}
        <polyline points={line(e20)} fill="none" stroke="#c9a86a" strokeWidth="1.6" />
        <polyline points={line(e10)} fill="none" stroke="#7aa2c9" strokeWidth="1.6" />
        {marker(chart.t, 'SIP', '#8fc49a')}
        {marker(chart.tc, 'EP ✓', '#c9a86a')}
        <text x={L} y={volTop - 4} fill="#9fb0bd" fontSize="10">Volume</text>
        <text x={L} y={H - 4} fill="#9fb0bd" fontSize="10">{chart.d0 ?? ''}</text>
        <text x={W - R} y={H - 4} fill="#9fb0bd" fontSize="10" textAnchor="end">{chart.d1 ?? ''}</text>
      </svg>
    </figure>
  );
}
