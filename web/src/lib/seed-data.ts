import type { AlertRules, HistoryItem, MarketType, SignalItem, WatchlistItem } from "./types";

export const INITIAL_SIGNALS: SignalItem[] = [
  {
    id: "nvda-1",
    symbol: "NVDA",
    market: "NASDAQ",
    timeframe: "15m",
    direction: "LONG",
    breakoutType: "Direnç / Hacim Takibi",
    level: 0,
    price: 0,
    changePct: "...",
    timeAgo: "Canlı yükleniyor",
    score: 78,
    techScore: 38,
    volRatio: "...",
    newsScore: 8,
    sentiment: "Bullish",
    newsSource: "Yahoo Finance",
    newsHeadline: "Canlı haber başlığı yükleniyor...",
    newsSummary: "Canlı piyasa mumları ve hacim verisi bağlandığında otomatik güncellenir.",
    reasons: ["Yahoo Finance canlı 15m mum verisi çekiliyor..."],
    note: "Canlı direnç seviyesi kırılırsa sinyal üretilir.",
    tag: "İnceleniyor",
  },
  {
    id: "btc-1",
    symbol: "BTC/USDT",
    market: "CRYPTO",
    timeframe: "1h",
    direction: "LONG",
    breakoutType: "Direnç / Hacim Takibi",
    level: 0,
    price: 0,
    changePct: "...",
    timeAgo: "Canlı yükleniyor",
    score: 82,
    techScore: 40,
    volRatio: "...",
    newsScore: 8,
    sentiment: "Bullish",
    newsSource: "Binance Spot",
    newsHeadline: "Canlı haber başlığı yükleniyor...",
    newsSummary: "Binance Spot canlı mumları ve hacim oranları yükleniyor.",
    reasons: ["Binance Spot 1H canlı mum verisi çekiliyor..."],
    note: "Hacim 1.5x üzerine çıkarsa onay güçlü olur.",
    tag: "İnceleniyor",
  },
  {
    id: "tsla-1",
    symbol: "TSLA",
    market: "NASDAQ",
    timeframe: "15m",
    direction: "SHORT",
    breakoutType: "ORB / Seviye Takibi",
    level: 0,
    price: 0,
    changePct: "...",
    timeAgo: "Canlı yükleniyor",
    score: 74,
    techScore: 36,
    volRatio: "...",
    newsScore: 7,
    sentiment: "Nötr",
    newsSource: "Yahoo Finance",
    newsHeadline: "Canlı haber başlığı yükleniyor...",
    newsSummary: "NASDAQ seans mumları ve açılış hacmi analiz ediliyor.",
    reasons: ["Yahoo Finance 15m mum verisi çekiliyor..."],
    note: "Açılış bandı kırılımı bekleniyor.",
    tag: "İnceleniyor",
  },
  {
    id: "sol-1",
    symbol: "SOL/USDT",
    market: "CRYPTO",
    timeframe: "4h",
    direction: "LONG",
    breakoutType: "Range Bandı Takibi",
    level: 0,
    price: 0,
    changePct: "...",
    timeAgo: "Canlı yükleniyor",
    score: 76,
    techScore: 38,
    volRatio: "...",
    newsScore: 7,
    sentiment: "Bullish",
    newsSource: "Binance Spot",
    newsHeadline: "Canlı haber başlığı yükleniyor...",
    newsSummary: "4H zaman dilimindeki yatay bant verisi yükleniyor.",
    reasons: ["Binance Spot 4H canlı mum verisi çekiliyor..."],
    note: "4H kapanış onayı bekleniyor.",
    tag: "İnceleniyor",
  },
  {
    id: "qqq-1",
    symbol: "QQQ",
    market: "NASDAQ",
    timeframe: "1h",
    direction: "LONG",
    breakoutType: "Endeks Yapı Takibi",
    level: 0,
    price: 0,
    changePct: "...",
    timeAgo: "Canlı yükleniyor",
    score: 71,
    techScore: 35,
    volRatio: "...",
    newsScore: 6,
    sentiment: "Nötr",
    newsSource: "Yahoo Finance",
    newsHeadline: "Canlı haber başlığı yükleniyor...",
    newsSummary: "NASDAQ-100 ETF mumları ve makro haber akışı kontrol ediliyor.",
    reasons: ["Yahoo Finance 1H canlı mum verisi çekiliyor..."],
    note: "Endeks yönü hisseler için referans alınır.",
    tag: "İnceleniyor",
  },
];

export const INITIAL_WATCHLIST: WatchlistItem[] = [
  { id: "w-btc", symbol: "BTC/USDT", market: "CRYPTO", timeframes: "15m, 1h, 4h", active: true },
  { id: "w-eth", symbol: "ETH/USDT", market: "CRYPTO", timeframes: "15m, 1h, 4h", active: true },
  { id: "w-sol", symbol: "SOL/USDT", market: "CRYPTO", timeframes: "15m, 1h, 4h", active: true },
  { id: "w-sui", symbol: "SUI/USDT", market: "CRYPTO", timeframes: "15m, 1h", active: false },
  { id: "w-nvda", symbol: "NVDA", market: "NASDAQ", timeframes: "15m, 1h", active: true },
  { id: "w-tsla", symbol: "TSLA", market: "NASDAQ", timeframes: "15m, 1h", active: true },
  { id: "w-aapl", symbol: "AAPL", market: "NASDAQ", timeframes: "15m, 1h", active: true },
  { id: "w-qqq", symbol: "QQQ", market: "NASDAQ", timeframes: "15m, 1h, 4h", active: true },
  { id: "w-msft", symbol: "MSFT", market: "NASDAQ", timeframes: "1h, 4h", active: true },
  { id: "w-meta", symbol: "META", market: "NASDAQ", timeframes: "15m, 1h", active: false },
];

export const INITIAL_HISTORY: HistoryItem[] = [
  {
    id: "h-1",
    date: "Örnek Kayıt",
    symbol: "ETH/USDT",
    market: "CRYPTO / 1h",
    type: "Direnç Kırılımı",
    score: 86,
    entry: "-",
    h4: "+2.8%",
    h24: "+4.1%",
    status: "Başarılı",
  },
  {
    id: "h-2",
    date: "Örnek Kayıt",
    symbol: "AAPL",
    market: "NASDAQ / 15m",
    type: "ORB Kırılımı",
    score: 81,
    entry: "-",
    h4: "+1.4%",
    h24: "+1.9%",
    status: "Başarılı",
  },
  {
    id: "h-3",
    date: "Örnek Kayıt",
    symbol: "AVAX/USDT",
    market: "CRYPTO / 4h",
    type: "Trend Kırılımı",
    score: 76,
    entry: "-",
    h4: "-1.6%",
    h24: "-2.3%",
    status: "Fakeout",
  },
];

export const DEFAULT_RULES: AlertRules = {
  minAlertScore: 75,
  minVolumeMultiplier: 1.5,
  requireCandleClose: true,
};

export function formatPrice(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "-";
  if (value >= 1000) {
    return `$${value.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
  }
  if (value >= 1) {
    return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `$${value.toLocaleString("en-US", { minimumFractionDigits: 4, maximumFractionDigits: 4 })}`;
}

export function getTradingViewUrl(symbol: string, market: MarketType): string {
  if (market === "CRYPTO") {
    const pair = symbol.replace("/", "").toUpperCase();
    return `https://www.tradingview.com/chart/?symbol=BINANCE:${encodeURIComponent(pair)}`;
  }
  return `https://www.tradingview.com/chart/?symbol=NASDAQ:${encodeURIComponent(symbol.toUpperCase())}`;
}
