import { useEffect, useMemo, useState } from 'react';
import { sampleData } from './data';
import type { Driver, IndexCard, MarketCode, MarketDashboardData, StockRow } from './types';
import { BarChart, CandleChart } from './components/Charts';

const pct = (n: number) => `${n >= 0 ? '+' : ''}${n.toFixed(1)}%`;

function StockCard({ stock, currency, onRemove, defaultOpen = false }: { stock: StockRow; currency: string; onRemove?: () => void; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <article className="stock-card">
      <div className="stock-head">
        <div>
          <strong>{stock.ticker}</strong> <span className="muted">{stock.name}</span>
          <div className="muted small">{stock.stage} · Grade {stock.grade}</div>
        </div>
        <div className="price">
          {currency}{stock.price.toLocaleString()}
          <div className={stock.dayPct >= 0 ? 'pos-text' : 'neg-text'}>{pct(stock.dayPct)}</div>
        </div>
      </div>
      <div className="stats">
        <span>Trigger {stock.triggerDate}</span>
        <span>{currency}{stock.triggerPrice.toLocaleString()}</span>
        <span>Gap {pct(stock.gapPct)}</span>
        {stock.ema20 ? <span>EMA20 {currency}{stock.ema20}</span> : null}
      </div>
      <p className="catalyst">{stock.catalyst}</p>
      <div className="row">
        <button onClick={() => setOpen(!open)}>{open ? 'Hide chart' : 'Chart'}</button>
        {onRemove ? <button className="ghost" onClick={onRemove}>Remove</button> : null}
      </div>
      {open ? <CandleChart chart={stock.chart} currency={currency} label={stock.ticker} /> : null}
    </article>
  );
}

function DriverRow({ driver, currency }: { driver: Driver; currency: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="driver-block">
      <div className="driver">
        <strong>{driver.ticker}</strong>
        {driver.name ? <span className="muted">{driver.name}</span> : null}
        {driver.price != null ? <span>{currency}{driver.price.toLocaleString()}</span> : null}
        <span className={driver.fiveDayPct >= 0 ? 'pos-text' : 'neg-text'}>{pct(driver.fiveDayPct)} 5d</span>
        <span>contrib {driver.contribution}</span><span>ADR {driver.adrPct}%</span>
        <button className="chart-btn" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Hide chart' : 'Chart'}</button>
      </div>
      {open ? <CandleChart chart={driver.chart} currency={currency} label={driver.ticker} /> : null}
    </div>
  );
}

function IndexCardView({ idx, currency }: { idx: IndexCard; currency: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mini-card">
      <div className="mini-title">{idx.name} · {idx.trend}</div>
      <div className="index-level">{idx.level.toLocaleString()}</div>
      <div className="muted">today {pct(idx.todayPct)} · 5d {pct(idx.fiveDayPct)}</div>
      <BarChart title="Daily %" values={idx.dailyPct} format={(n) => `${n}%`} />
      <button className="chart-btn" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Hide chart' : 'Candlestick chart'}</button>
      {open ? <CandleChart chart={idx.chart} currency={currency} label={idx.name} /> : null}
    </div>
  );
}

export default function App() {
  const [market, setMarket] = useState<MarketCode>(() => (localStorage.getItem('market') as MarketCode) || 'US');
  const [removed, setRemoved] = useState<string[]>([]);
  const [live, setLive] = useState<Partial<Record<MarketCode, MarketDashboardData>>>({});
  useEffect(() => { fetch(`data/${market}.json`, { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(d => { if (d) setLive(p => ({...p, [market]: d})); }).catch(() => {}); }, [market]);
  const data = live[market] || sampleData[market];
  const watchlist = useMemo(() => data.watchlist.filter((s) => !removed.includes(`${market}:${s.ticker}`)), [data, market, removed]);
  const removedHere = data.watchlist.filter((s) => removed.includes(`${market}:${s.ticker}`));

  const choose = (m: MarketCode) => { setMarket(m); localStorage.setItem('market', m); };

  return (
    <main>
      <header className="top">
        <div>
          <h1>Market Dashboard</h1>
          <p className="muted">{data.label} · session {data.sessionDate} · {data.status}<br />{data.schedule}</p>
        </div>
        <label className="market-picker">
          Market
          <select value={market} onChange={(e) => choose(e.target.value as MarketCode)} aria-label="Market">
            <option value="US">US</option>
            <option value="IN">India</option>
          </select>
        </label>
      </header>

      <nav className="nav" aria-label="Sections">
        {['Breadth', 'Groups', 'SIP', 'Confirmed', 'Special', 'Archive'].map((s) => (
          <a key={s} href={`#${s.toLowerCase()}`}>{s}</a>
        ))}
      </nav>

      <section id="breadth">
        <h2>Market breadth</h2>
        <div className="verdict"><span className="pill">{data.regime}</span><span className="muted"> regime backdrop only</span>
          <ul><li>{data.breadthBullet}</li></ul>
        </div>
        <div className="grid grid-breadth">
          <BarChart title="Net new 52w highs − lows" values={data.breadth.map((b) => b.netHighsLows)} />
          <BarChart title="Stocks up ≥4%" values={data.breadth.map((b) => b.up4)} />
          <BarChart title="Stocks down ≥4%" values={data.breadth.map((b) => -b.down4)} format={(n) => String(Math.abs(n))} />
          <BarChart title="% above 50DMA" values={data.breadth.map((b) => b.pctAbove50)} format={(n) => `${n}%`} />
          <BarChart title="% above 200DMA" values={data.breadth.map((b) => b.pctAbove200)} format={(n) => `${n}%`} />
          <BarChart title="Advance %" values={data.breadth.map((b) => b.advancePct)} format={(n) => `${n}%`} />
        </div>
        <div className="grid grid-index">
          {data.indexes.map((idx) => <IndexCardView key={idx.name} idx={idx} currency={data.currency} />)}
        </div>
      </section>

      <section id="groups">
        <h2>Leading groups (5-day)</h2>
        <div className="group-grid">
        {data.groups.map((g) => (
          <details className="group" key={g.name}>
            <summary><span>{g.name}</span><strong>{pct(g.fiveDayPct)} 5d</strong></summary>
            <p className="muted">{g.breadth} · today {pct(g.todayPct)} · drivers by contribution</p>
            {g.drivers.map((d) => <DriverRow key={d.ticker} driver={d} currency={data.currency} />)}
          </details>
        ))}
        </div>
      </section>

      <section id="sip">
        <h2>Stocks in Play (SIP)</h2>
        <p className="muted">Nothing is called EP on scan day. EP (confirmed) only after 5 good sessions.</p>
        <div className="card-grid">{data.sips.map((s) => <StockCard key={s.ticker} stock={s} currency={data.currency} defaultOpen />)}</div>
      </section>

      <section id="confirmed">
        <h2>Confirmed EP — tracked until close below 20-day EMA</h2>
        {data.confirmedEps.length ? <div className="card-grid">{data.confirmedEps.map((s) => <StockCard key={s.ticker} stock={s} currency={data.currency} />)}</div> : <p className="muted">No confirmed EPs.</p>}
      </section>

      <section id="special">
        <h2>Special / watchlist</h2>
        <div className="card-grid">{watchlist.map((s) => <StockCard key={s.ticker} stock={s} currency={data.currency} onRemove={() => setRemoved([...removed, `${market}:${s.ticker}`])} />)}</div>
        {removedHere.length ? (
          <div className="removed"><h3>Removed by you</h3>
            {removedHere.map((s) => <button key={s.ticker} onClick={() => setRemoved(removed.filter((r) => r !== `${market}:${s.ticker}`))}>Restore {s.ticker}</button>)}
          </div>
        ) : null}
      </section>

      <section id="archive">
        <h2>SIP → EP follow-through archive</h2>
        <div className="archive-grid">
        {data.archive.map((r) => (
          <div className="archive-row" key={`${r.ticker}-${r.triggerDate}`}>
            <strong>{r.ticker}</strong><span>{r.triggerDate}</span><span>{r.status}</span><span>{r.grade}</span>
            <span>+1 {r.plus1}</span><span>+5 {r.plus5}</span><span>+20 {r.plus20}</span>
          </div>
        ))}
        </div>
      </section>

      <footer className="muted small">
        Live JSON from GitHub Actions when available, otherwise sample fallback — not investment advice. No buy/sell signals. Connect your own data source server-side; never put API keys in frontend code.
      </footer>
    </main>
  );
}
