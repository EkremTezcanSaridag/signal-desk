export type MarketType = "CRYPTO" | "NASDAQ";
export type Direction = "LONG" | "SHORT";
export type ReviewTag = "İnceleniyor" | "Geçerli" | "Fakeout";
export type Sentiment = "Bullish" | "Bearish" | "Nötr";
export type ActiveTab = "radar" | "rules" | "history";
export type Timeframe = "15m" | "1h" | "4h" | "1d";

export interface OhlcvCandle {
  /** UNIX timestamp in seconds */
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface BreakoutSummary {
  detected: boolean;
  direction: Direction;
  level: number;
  time: number;
  type: string;
  volumeMultiplier: number;
}

export interface HeadlineSummary {
  title: string;
  publisher: string;
  link: string;
  publishedAt: number;
}

export interface MarketAnalysis {
  latestPrice: number;
  changePct: number;
  resistance: number;
  support: number;
  volumeMultiplier: number;
  techScore: number;
  breakout: BreakoutSummary | null;
}

export interface MarketChartPayload {
  symbol: string;
  market: MarketType;
  timeframe: Timeframe;
  source: string;
  fetchedAt: string;
  candles: OhlcvCandle[];
  analysis: MarketAnalysis;
  headline: HeadlineSummary | null;
}

export interface SignalItem {
  id: string;
  symbol: string;
  market: MarketType;
  timeframe: Timeframe;
  direction: Direction;
  breakoutType: string;
  level: number;
  price: number;
  changePct: string;
  timeAgo: string;
  score: number;
  techScore: number;
  volRatio: string;
  newsScore: number;
  sentiment: Sentiment;
  newsSource: string;
  newsHeadline: string;
  newsSummary: string;
  newsLink?: string;
  reasons: string[];
  note: string;
  tag: ReviewTag;
  isLive?: boolean;
  dataSource?: string;
}

export interface WatchlistItem {
  id: string;
  symbol: string;
  market: MarketType;
  timeframes: string;
  active: boolean;
}

export interface HistoryItem {
  id: string;
  date: string;
  symbol: string;
  market: string;
  type: string;
  score: number;
  entry: string;
  h4: string;
  h24: string;
  status: "Başarılı" | "Fakeout" | "Beklemede";
}

export interface AlertRules {
  minAlertScore: number;
  minVolumeMultiplier: number;
  requireCandleClose: boolean;
}
