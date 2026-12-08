import type {
  BreakoutSummary,
  HeadlineSummary,
  MarketAnalysis,
  MarketChartPayload,
  MarketType,
  OhlcvCandle,
  Timeframe,
} from "./types";

const YAHOO_HEADERS = {
  "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36",
};

const CRYPTO_NEWS_QUERY: Record<string, string> = {
  BTC: "Bitcoin",
  ETH: "Ethereum",
  SOL: "Solana",
  AVAX: "Avalanche crypto",
  SUI: "Sui crypto",
};

function normalizeCandles(raw: OhlcvCandle[]): OhlcvCandle[] {
  const map = new Map<number, OhlcvCandle>();
  for (const c of raw) {
    if (
      !Number.isFinite(c.time) ||
      !Number.isFinite(c.open) ||
      !Number.isFinite(c.high) ||
      !Number.isFinite(c.low) ||
      !Number.isFinite(c.close)
    ) {
      continue;
    }
    map.set(c.time, {
      time: Math.floor(c.time),
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close,
      volume: Number.isFinite(c.volume) ? c.volume : 0,
    });
  }
  return Array.from(map.values()).sort((a, b) => a.time - b.time);
}

function aggregateFourHourCandles(hourly: OhlcvCandle[]): OhlcvCandle[] {
  const bucketSeconds = 4 * 3600;
  const buckets = new Map<number, OhlcvCandle>();

  for (const c of hourly) {
    const bucketTime = Math.floor(c.time / bucketSeconds) * bucketSeconds;
    const existing = buckets.get(bucketTime);
    if (!existing) {
      buckets.set(bucketTime, { ...c, time: bucketTime });
    } else {
      existing.high = Math.max(existing.high, c.high);
      existing.low = Math.min(existing.low, c.low);
      existing.close = c.close;
      existing.volume += c.volume;
    }
  }

  return Array.from(buckets.values()).sort((a, b) => a.time - b.time);
}

async function fetchBinanceCandles(symbol: string, timeframe: Timeframe): Promise<OhlcvCandle[]> {
  const pair = symbol.replace("/", "").toUpperCase();
  const url = `https://data-api.binance.vision/api/v3/klines?symbol=${encodeURIComponent(pair)}&interval=${timeframe}&limit=120`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Binance API hatası (${res.status})`);
  }
  const rows = (await res.json()) as unknown[];
  if (!Array.isArray(rows)) {
    throw new Error("Binance beklenen mum listesini döndürmedi.");
  }

  const parsed: OhlcvCandle[] = rows.map((row) => {
    const r = row as [number, string, string, string, string, string];
    return {
      time: Math.floor(Number(r[0]) / 1000),
      open: Number(r[1]),
      high: Number(r[2]),
      low: Number(r[3]),
      close: Number(r[4]),
      volume: Number(r[5]),
    };
  });

  return normalizeCandles(parsed);
}

async function fetchYahooCandles(symbol: string, timeframe: Timeframe): Promise<OhlcvCandle[]> {
  const queryMap: Record<Timeframe, { interval: string; range: string }> = {
    "15m": { interval: "15m", range: "5d" },
    "1h": { interval: "1h", range: "1mo" },
    "4h": { interval: "1h", range: "1mo" },
    "1d": { interval: "1d", range: "6mo" },
  };
  const cfg = queryMap[timeframe];
  const cleanSymbol = symbol.trim().toUpperCase();
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(cleanSymbol)}?interval=${cfg.interval}&range=${cfg.range}`;
  const res = await fetch(url, { headers: YAHOO_HEADERS, cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Yahoo Finance API hatası (${res.status})`);
  }
  const json = (await res.json()) as {
    chart?: {
      result?: Array<{
        timestamp?: number[];
        indicators?: {
          quote?: Array<{
            open?: Array<number | null>;
            high?: Array<number | null>;
            low?: Array<number | null>;
            close?: Array<number | null>;
            volume?: Array<number | null>;
          }>;
        };
      }>;
    };
  };

  const result = json.chart?.result?.[0];
  const timestamps = result?.timestamp ?? [];
  const quote = result?.indicators?.quote?.[0];
  if (!quote || timestamps.length === 0) {
    throw new Error(`${cleanSymbol} için mum verisi bulunamadı.`);
  }

  const parsed: OhlcvCandle[] = [];
  for (let i = 0; i < timestamps.length; i++) {
    const o = quote.open?.[i];
    const h = quote.high?.[i];
    const l = quote.low?.[i];
    const c = quote.close?.[i];
    const v = quote.volume?.[i];
    if (o == null || h == null || l == null || c == null) continue;
    parsed.push({
      time: timestamps[i],
      open: Number(o.toFixed(4)),
      high: Number(h.toFixed(4)),
      low: Number(l.toFixed(4)),
      close: Number(c.toFixed(4)),
      volume: v ?? 0,
    });
  }

  const normalized = normalizeCandles(parsed);
  return timeframe === "4h" ? aggregateFourHourCandles(normalized) : normalized;
}

export function analyzeCandles(candles: OhlcvCandle[], timeframe: Timeframe): MarketAnalysis {
  if (candles.length < 2) {
    const only = candles[0];
    return {
      latestPrice: only?.close ?? 0,
      changePct: 0,
      resistance: only?.high ?? 0,
      support: only?.low ?? 0,
      volumeMultiplier: 1,
      techScore: 30,
      breakout: null,
    };
  }

  const last = candles[candles.length - 1];
  const prev = candles[candles.length - 2];
  const changePct = prev.close > 0 ? ((last.close - prev.close) / prev.close) * 100 : 0;

  const lookback = 20;
  const recentWindow = candles.slice(Math.max(0, candles.length - 1 - lookback), candles.length - 1);
  const resistance = Math.max(...recentWindow.map((c) => c.high));
  const support = Math.min(...recentWindow.map((c) => c.low));
  const avgVol =
    recentWindow.reduce((sum, c) => sum + c.volume, 0) / Math.max(1, recentWindow.length);
  const volumeMultiplier = avgVol > 0 ? Number((last.volume / avgVol).toFixed(2)) : 1;

  // Son 12 mum içinde hacim onaylı kırılım ara
  let breakout: BreakoutSummary | null = null;
  const scanStart = Math.max(lookback, candles.length - 12);
  for (let i = candles.length - 1; i >= scanStart; i--) {
    const bar = candles[i];
    const win = candles.slice(i - lookback, i);
    const winRes = Math.max(...win.map((c) => c.high));
    const winSup = Math.min(...win.map((c) => c.low));
    const winAvgVol = win.reduce((s, c) => s + c.volume, 0) / win.length;
    const barVolMult = winAvgVol > 0 ? Number((bar.volume / winAvgVol).toFixed(2)) : 1;

    if (barVolMult >= 1.3 && bar.close > winRes) {
      breakout = {
        detected: true,
        direction: "LONG",
        level: winRes,
        time: bar.time,
        type: `${timeframe} Yatay Direnç Kırılımı`,
        volumeMultiplier: barVolMult,
      };
      break;
    }
    if (barVolMult >= 1.3 && bar.close < winSup) {
      breakout = {
        detected: true,
        direction: "SHORT",
        level: winSup,
        time: bar.time,
        type: `${timeframe} Yatay Destek Kırılımı`,
        volumeMultiplier: barVolMult,
      };
      break;
    }
  }

  const activeVol = breakout ? breakout.volumeMultiplier : volumeMultiplier;
  const baseScore = breakout ? 36 : 22;
  const volBonus = Math.min(14, Math.max(0, Math.round((activeVol - 1) * 8)));
  const rangeSpan = Math.max(1e-8, resistance - support);
  const edgeProximity = Math.max(
    Math.max(0, 1 - Math.abs(resistance - last.close) / rangeSpan),
    Math.max(0, 1 - Math.abs(last.close - support) / rangeSpan)
  );
  const proximityBonus = breakout ? 0 : Math.round(edgeProximity * 10);
  const techScore = Math.min(50, baseScore + volBonus + proximityBonus);

  return {
    latestPrice: last.close,
    changePct: Number(changePct.toFixed(2)),
    resistance,
    support,
    volumeMultiplier,
    techScore,
    breakout,
  };
}

async function fetchLatestHeadline(
  symbol: string,
  market: MarketType
): Promise<HeadlineSummary | null> {
  try {
    const baseTicker = symbol.split("/")[0].toUpperCase();
    const query =
      market === "CRYPTO" ? CRYPTO_NEWS_QUERY[baseTicker] ?? baseTicker : symbol.toUpperCase();
    const url = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(query)}&quotesCount=0&newsCount=1`;
    const res = await fetch(url, { headers: YAHOO_HEADERS, cache: "no-store" });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      news?: Array<{
        title?: string;
        publisher?: string;
        link?: string;
        providerPublishTime?: number;
      }>;
    };
    const item = json.news?.[0];
    if (!item?.title) return null;
    return {
      title: item.title,
      publisher: item.publisher ?? "Yahoo Finance",
      link: item.link ?? "",
      publishedAt: item.providerPublishTime ?? Math.floor(Date.now() / 1000),
    };
  } catch {
    return null;
  }
}

export async function fetchMarketChart(
  symbol: string,
  market: MarketType,
  timeframe: Timeframe
): Promise<MarketChartPayload> {
  const [candles, headline] = await Promise.all([
    market === "CRYPTO"
      ? fetchBinanceCandles(symbol, timeframe)
      : fetchYahooCandles(symbol, timeframe),
    fetchLatestHeadline(symbol, market),
  ]);

  if (candles.length === 0) {
    throw new Error(`${symbol} için geçerli mum verisi alınamadı.`);
  }

  return {
    symbol: symbol.toUpperCase(),
    market,
    timeframe,
    source: market === "CRYPTO" ? "Binance Spot (Canlı)" : "Yahoo Finance (Canlı)",
    fetchedAt: new Date().toISOString(),
    candles,
    analysis: analyzeCandles(candles, timeframe),
    headline,
  };
}
