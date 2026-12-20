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

export function Sparkline({ closes }: { closes: number[] }) {
  const min = Math.min(...closes);
  const max = Math.max(...closes);
  const points = closes.map((c, i) => `${(i / (closes.length - 1)) * 320},${92 - ((c - min) / Math.max(max - min, 1)) * 78}`).join(' ');
  const ema = (period: number) => {
    const k = 2 / (period + 1);
    let prev = closes[0];
    return closes.map((c, i) => {
      prev = i === 0 ? c : c * k + prev * (1 - k);
      return `${(i / (closes.length - 1)) * 320},${92 - ((prev - min) / Math.max(max - min, 1)) * 78}`;
    }).join(' ');
  };
  return (
    <svg className="spark" viewBox="0 0 320 100" role="img" aria-label="Price chart with EMA 10 and EMA 20">
      <polyline points={ema(20)} fill="none" stroke="#c9a86a" strokeWidth="2" />
      <polyline points={ema(10)} fill="none" stroke="#7aa2c9" strokeWidth="2" />
      <polyline points={points} fill="none" stroke="#d7e0d8" strokeWidth="2.5" />
    </svg>
  );
}
