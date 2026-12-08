"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_RULES,
  formatPrice,
  INITIAL_HISTORY,
  INITIAL_SIGNALS,
  INITIAL_WATCHLIST,
} from "@/lib/seed-data";
import type {
  ActiveTab,
  AlertRules,
  MarketChartPayload,
  MarketType,
  ReviewTag,
  SignalItem,
  Timeframe,
  WatchlistItem,
} from "@/lib/types";
import { HeaderBar } from "./header-bar";
import { HistoryTable } from "./history-table";
import { MetricStrip } from "./metric-strip";
import { SignalDetail } from "./signal-detail";
import { SignalFeed } from "./signal-feed";
import { WatchlistRules } from "./watchlist-rules";

function applyLivePayloadToSignal(item: SignalItem, payload: MarketChartPayload): SignalItem {
  const { analysis, headline, source } = payload;
  const newsScore = headline ? 8 : 5;
  const totalScore = Math.min(100, analysis.techScore + newsScore * 5);
  const sign = analysis.changePct >= 0 ? "+" : "";

  const reasons = [
    `Canlı kaynak: ${source} (${payload.timeframe} son ${payload.candles.length} mum).`,
    `Son kapanış ${formatPrice(analysis.latestPrice)} · 20-bar direnç ${formatPrice(analysis.resistance)} · destek ${formatPrice(analysis.support)}.`,
    analysis.breakout
      ? `Son 12 mum içinde ${analysis.breakout.type} tespit edildi (hacim ${analysis.breakout.volumeMultiplier.toFixed(2)}x).`
      : `Son 12 mumda teyitli kırılım yok; son mum hacmi ortalamanın ${analysis.volumeMultiplier.toFixed(2)}x katında.`,
  ];

  return {
    ...item,
    timeframe: payload.timeframe,
    direction: analysis.breakout?.direction ?? (analysis.changePct >= 0 ? "LONG" : "SHORT"),
    breakoutType: analysis.breakout?.type ?? "20-Bar Direnç/Destek İzleme",
    level: analysis.breakout?.level ?? analysis.resistance,
    price: analysis.latestPrice,
    changePct: `${sign}${analysis.changePct.toFixed(2)}%`,
    timeAgo: "Canlı",
    score: totalScore,
    techScore: analysis.techScore,
    volRatio: `${analysis.volumeMultiplier.toFixed(2)}x Ort.`,
    newsScore,
    sentiment: analysis.changePct >= 0 ? "Bullish" : "Bearish",
    newsSource: headline?.publisher ?? source,
    newsHeadline: headline?.title ?? `${item.symbol} için aktif haber akışı bekleniyor.`,
    newsSummary: headline
      ? "Yahoo Finance üzerinden çekilen en güncel başlık (AI Türkçe özet katmanı Python worker bağlandığında aktifleşir)."
      : "Bu parite için anlık haber başlığı bulunamadı; teknik veri canlı akıyor.",
    newsLink: headline?.link || undefined,
    reasons,
    isLive: true,
    dataSource: source,
  };
}

export function SignalDeskApp() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("radar");
  const [signals, setSignals] = useState<SignalItem[]>(INITIAL_SIGNALS);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>(INITIAL_WATCHLIST);
  const [rules, setRules] = useState<AlertRules>(DEFAULT_RULES);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_SIGNALS[0].id);
  const [marketFilter, setMarketFilter] = useState<"ALL" | MarketType>("ALL");
  const [minScore, setMinScore] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [chartCache, setChartCache] = useState<Record<string, MarketChartPayload>>({});
  const [activeTimeframe, setActiveTimeframe] = useState<Timeframe>(INITIAL_SIGNALS[0].timeframe);
  const [chartLoading, setChartLoading] = useState<boolean>(false);
  const [chartError, setChartError] = useState<string | null>(null);
  const requestCounter = useRef(0);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 3000);
  }, []);

  const fetchCandles = useCallback(
    async (symbol: string, market: MarketType, tf: Timeframe, signalId?: string) => {
      const cacheKey = `${symbol}:${market}:${tf}`;
      const reqId = ++requestCounter.current;
      setChartLoading(true);
      setChartError(null);

      try {
        const res = await fetch(
          `/api/candles?symbol=${encodeURIComponent(symbol)}&market=${market}&timeframe=${tf}`
        );
        const body = (await res.json()) as MarketChartPayload & { error?: string };
        if (!res.ok) {
          throw new Error(body.error ?? `HTTP ${res.status}`);
        }
        if (reqId === requestCounter.current) {
          setChartCache((prev) => ({ ...prev, [cacheKey]: body }));
          if (signalId) {
            setSignals((prev) =>
              prev.map((s) => (s.id === signalId ? applyLivePayloadToSignal(s, body) : s))
            );
          }
        }
      } catch (err) {
        if (reqId === requestCounter.current) {
          setChartError(err instanceof Error ? err.message : "Bilinmeyen hata");
        }
      } finally {
        if (reqId === requestCounter.current) {
          setChartLoading(false);
        }
      }
    },
    []
  );

  // İlk açılışta listedeki tüm sembollerin canlı verilerini çek
  useEffect(() => {
    let cancelled = false;
    async function hydrateAllSignals() {
      const results = await Promise.allSettled(
        INITIAL_SIGNALS.map(async (item) => {
          const res = await fetch(
            `/api/candles?symbol=${encodeURIComponent(item.symbol)}&market=${item.market}&timeframe=${item.timeframe}`
          );
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const payload = (await res.json()) as MarketChartPayload;
          return { item, payload };
        })
      );
      if (cancelled) return;

      const nextCache: Record<string, MarketChartPayload> = {};
      const nextById = new Map<string, SignalItem>();

      for (const result of results) {
        if (result.status === "fulfilled") {
          const { item, payload } = result.value;
          nextCache[`${item.symbol}:${item.market}:${item.timeframe}`] = payload;
          nextById.set(item.id, applyLivePayloadToSignal(item, payload));
        }
      }

      if (Object.keys(nextCache).length > 0) {
        setChartCache((prev) => ({ ...prev, ...nextCache }));
        setSignals((prev) => prev.map((s) => nextById.get(s.id) ?? s));
      }
    }

    hydrateAllSignals();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredSignals = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return signals.filter((s) => {
      if (marketFilter !== "ALL" && s.market !== marketFilter) return false;
      if (s.score < minScore) return false;
      if (query && !s.symbol.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [signals, marketFilter, minScore, searchQuery]);

  const selectedSignal = useMemo(
    () => signals.find((s) => s.id === selectedId) ?? signals[0],
    [signals, selectedId]
  );

  const activeCacheKey = `${selectedSignal.symbol}:${selectedSignal.market}:${activeTimeframe}`;
  const activeChartData = chartCache[activeCacheKey] ?? null;

  const handleSelectSignal = (id: string) => {
    const target = signals.find((s) => s.id === id);
    if (!target) return;
    setSelectedId(id);
    setActiveTimeframe(target.timeframe);
    setChartError(null);
    const key = `${target.symbol}:${target.market}:${target.timeframe}`;
    if (!chartCache[key]) {
      void fetchCandles(target.symbol, target.market, target.timeframe, target.id);
    }
  };

  const handleTimeframeChange = (tf: Timeframe) => {
    setActiveTimeframe(tf);
    void fetchCandles(selectedSignal.symbol, selectedSignal.market, tf, selectedSignal.id);
  };

  const handleOpenWatchlistChart = (symbol: string, market: MarketType) => {
    const existing = signals.find(
      (s) => s.symbol.toUpperCase() === symbol.toUpperCase() && s.market === market
    );
    if (existing) {
      setActiveTab("radar");
      handleSelectSignal(existing.id);
      return;
    }

    const newId = `watch-${symbol}-${market}`;
    const newItem: SignalItem = {
      id: newId,
      symbol: symbol.toUpperCase(),
      market,
      timeframe: "1h",
      direction: "LONG",
      breakoutType: "Watchlist Canlı İnceleme",
      level: 0,
      price: 0,
      changePct: "...",
      timeAgo: "Canlı yükleniyor",
      score: 75,
      techScore: 35,
      volRatio: "...",
      newsScore: 6,
      sentiment: "Nötr",
      newsSource: market === "CRYPTO" ? "Binance Spot" : "Yahoo Finance",
      newsHeadline: "Canlı veri çekiliyor...",
      newsSummary: "İzleme listesinden açıldı.",
      reasons: ["Canlı mum verileri yükleniyor..."],
      note: "",
      tag: "İnceleniyor",
    };

    setSignals((prev) => [newItem, ...prev]);
    setSelectedId(newId);
    setActiveTimeframe("1h");
    setActiveTab("radar");
    void fetchCandles(newItem.symbol, market, "1h", newId);
  };

  const handleUpdateTag = (id: string, tag: ReviewTag) => {
    setSignals((prev) => prev.map((s) => (s.id === id ? { ...s, tag } : s)));
    const target = signals.find((s) => s.id === id);
    if (target) showToast(`${target.symbol} "${tag}" olarak işaretlendi.`);
  };

  const handleUpdateNote = (id: string, note: string) => {
    setSignals((prev) => prev.map((s) => (s.id === id ? { ...s, note } : s)));
  };

  const handleAddSymbol = (symbol: string, market: MarketType) => {
    setWatchlist((prev) => [
      { id: `w-${Date.now()}`, symbol, market, timeframes: "15m, 1h", active: true },
      ...prev,
    ]);
    showToast(`${symbol} (${market}) izleme listesine eklendi.`);
  };

  const handleToggleSymbol = (id: string) => {
    setWatchlist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, active: !item.active } : item))
    );
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-4">
      <HeaderBar activeTab={activeTab} onTabChange={setActiveTab} />

      {activeTab === "radar" ? (
        <main className="space-y-4">
          <MetricStrip
            signals={signals}
            watchlist={watchlist}
            minAlertScore={rules.minAlertScore}
          />
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <SignalFeed
              signals={filteredSignals}
              selectedId={selectedSignal.id}
              marketFilter={marketFilter}
              minScore={minScore}
              searchQuery={searchQuery}
              onSelectSignal={handleSelectSignal}
              onMarketChange={setMarketFilter}
              onMinScoreChange={setMinScore}
              onSearchChange={setSearchQuery}
            />
            <SignalDetail
              signal={selectedSignal}
              chartData={activeChartData}
              chartLoading={chartLoading}
              chartError={chartError}
              activeTimeframe={activeTimeframe}
              onTimeframeChange={handleTimeframeChange}
              onRefreshChart={() =>
                void fetchCandles(
                  selectedSignal.symbol,
                  selectedSignal.market,
                  activeTimeframe,
                  selectedSignal.id
                )
              }
              onSendTelegram={(s) =>
                showToast(`${s.symbol} için Telegram bildirim önizlemesi tetiklendi (demo).`)
              }
              onUpdateTag={handleUpdateTag}
              onUpdateNote={handleUpdateNote}
            />
          </section>
        </main>
      ) : activeTab === "rules" ? (
        <WatchlistRules
          watchlist={watchlist}
          rules={rules}
          previewSignal={selectedSignal}
          onAddSymbol={handleAddSymbol}
          onToggleSymbol={handleToggleSymbol}
          onOpenChart={handleOpenWatchlistChart}
          onUpdateRules={setRules}
        />
      ) : (
        <HistoryTable history={INITIAL_HISTORY} />
      )}

      {toastMessage ? (
        <div className="fixed bottom-5 right-5 z-50 bg-[var(--sd-card)] border border-[var(--sd-primary)] text-[var(--sd-fg)] px-4 py-3 rounded-xl shadow-lg text-xs max-w-sm">
          {toastMessage}
        </div>
      ) : null}
    </div>
  );
}
