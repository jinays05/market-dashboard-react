export type MarketCode = 'US' | 'IN';

export interface BreadthSession {
  date: string;
  netHighsLows: number;
  up4: number;
  down4: number;
  pctAbove50: number;
  pctAbove200: number;
  advancePct: number;
  upVolumeShare: number;
  equalWeightGap: number;
}

export interface IndexCard {
  name: string;
  level: number;
  todayPct: number;
  fiveDayPct: number;
  trend: 'Up' | 'Down' | 'Chop';
  dailyPct: number[];
}

export interface Driver {
  ticker: string;
  fiveDayPct: number;
  contribution: number;
  adrPct: number;
}

export interface LeadingGroup {
  name: string;
  fiveDayPct: number;
  todayPct: number;
  breadth: string;
  drivers: Driver[];
}

export interface StockRow {
  ticker: string;
  name: string;
  price: number;
  dayPct: number;
  triggerDate: string;
  triggerPrice: number;
  gapPct: number;
  grade: string;
  stage: string;
  catalyst: string;
  ema20?: number;
  closes: number[];
}

export interface MarketDashboardData {
  code: MarketCode;
  label: string;
  currency: string;
  sessionDate: string;
  status: 'FINAL' | 'PROVISIONAL';
  schedule: string;
  regime: 'PRESS' | 'SELECTIVE' | 'DEFEND';
  breadthBullet: string;
  breadth: BreadthSession[];
  indexes: IndexCard[];
  groups: LeadingGroup[];
  sips: StockRow[];
  confirmedEps: StockRow[];
  watchlist: StockRow[];
  archive: Array<{ ticker: string; triggerDate: string; status: string; grade: string; plus1: string; plus5: string; plus20: string }>;
}
