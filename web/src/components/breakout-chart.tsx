"use client";

import { useEffect, useRef, useState } from "react";
import {
  CandlestickSeries,
  ColorType,
  createChart,
  createSeriesMarkers,
  HistogramSeries,
  LineStyle,
  type CandlestickData,
  type HistogramData,
  type SeriesMarkerBar,
  type UTCTimestamp,
} from "lightweight-charts";
import { ExternalLink, RefreshCw } from "lucide-react";
import { formatPrice, getTradingViewUrl } from "@/lib/seed-data";
import type { BreakoutSummary, MarketType, OhlcvCandle, Timeframe } from "@/lib/types";

interface BreakoutChartProps {
  symbol: string;
  market: MarketType;
  timeframe: Timeframe;
  candles: OhlcvCandle[];
  resistance: number;
  support: number;
  breakout: BreakoutSummary | null;
  source: string | null;
  loading: boolean;
  error: string | null;
  onTimeframeChange: (tf: Timeframe) => void;
  onRefresh: () => void;
}

const TIMEFRAMES: Timeframe[] = ["15m", "1h", "4h", "1d"];

function formatBarTime(tsSeconds: number): string {
  return new Date(tsSeconds * 1000).toLocaleString("tr-TR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function BreakoutChart({
  symbol,
  market,
  timeframe,
  candles,
  resistance,
  support,
  breakout,
  source,
  loading,
  error,
  onTimeframeChange,
  onRefresh,
}: BreakoutChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hoveredBar, setHoveredBar] = useState<OhlcvCandle | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || candles.length === 0) return;

    const chart = createChart(container, {
      width: container.clientWidth,
      height: 340,
      layout: {
        background: { type: ColorType.Solid, color: "#182030" },
        textColor: "#8b9bb4",
        fontSize: 12,
      },
      grid: {
        vertLines: { color: "rgba(37, 50, 72, 0.55)" },
        horzLines: { color: "rgba(37, 50, 72, 0.55)" },
      },
      crosshair: {
        vertLine: { color: "#4b5e7c", labelBackgroundColor: "#253248" },
        horzLine: { color: "#4b5e7c", labelBackgroundColor: "#253248" },
      },
      rightPriceScale: {
        borderColor: "#253248",
        scaleMargins: { top: 0.1, bottom: 0.24 },
      },
      timeScale: {
        borderColor: "#253248",
        timeVisible: true,
        secondsVisible: false,
      },
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#22c55e",
      downColor: "#ef4444",
      borderUpColor: "#22c55e",
      borderDownColor: "#ef4444",
      wickUpColor: "#22c55e",
      wickDownColor: "#ef4444",
    });

    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: "volume" },
      priceScaleId: "",
    });
    volumeSeries.priceScale().applyOptions({
      scaleMargins: { top: 0.78, bottom: 0 },
    });

    const candleMap = new Map<number, OhlcvCandle>();
    const candleData: CandlestickData<UTCTimestamp>[] = [];
    const volumeData: HistogramData<UTCTimestamp>[] = [];

    for (const c of candles) {
      const t = c.time as UTCTimestamp;
      candleMap.set(c.time, c);
      candleData.push({ time: t, open: c.open, high: c.high, low: c.low, close: c.close });
      const isBreakoutBar = breakout && breakout.time === c.time;
      volumeData.push({
        time: t,
        value: c.volume,
        color: isBreakoutBar
          ? "rgba(59, 130, 246, 0.9)"
          : c.close >= c.open
            ? "rgba(34, 197, 94, 0.4)"
            : "rgba(239, 68, 68, 0.4)",
      });
    }

    candleSeries.setData(candleData);
    volumeSeries.setData(volumeData);

    if (resistance > 0) {
      candleSeries.createPriceLine({
        price: resistance,
        color: "#f59e0b",
        lineWidth: 1,
        lineStyle: LineStyle.Dashed,
        axisLabelVisible: true,
        title: "20-Bar Direnç",
      });
    }

    if (support > 0) {
      candleSeries.createPriceLine({
        price: support,
        color: "#60a5fa",
        lineWidth: 1,
        lineStyle: LineStyle.Dotted,
        axisLabelVisible: true,
        title: "20-Bar Destek",
      });
    }

    if (breakout) {
      const marker: SeriesMarkerBar<UTCTimestamp> = {
        time: breakout.time as UTCTimestamp,
        position: breakout.direction === "LONG" ? "belowBar" : "aboveBar",
        color: breakout.direction === "LONG" ? "#22c55e" : "#ef4444",
        shape: breakout.direction === "LONG" ? "arrowUp" : "arrowDown",
        text: `Kırılım (${breakout.volumeMultiplier.toFixed(1)}x)`,
      };
      createSeriesMarkers(candleSeries, [marker]);
    }

    chart.timeScale().fitContent();

    chart.subscribeCrosshairMove((param) => {
      if (!param.time || typeof param.time !== "number") {
        setHoveredBar(null);
        return;
      }
      setHoveredBar(candleMap.get(param.time) ?? null);
    });

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      chart.applyOptions({ width: Math.floor(entry.contentRect.width) });
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      chart.remove();
    };
  }, [candles, resistance, support, breakout]);

  const activeBar = hoveredBar ?? candles[candles.length - 1] ?? null;

  return (
    <div className="bg-[var(--sd-surface)] border border-[var(--sd-border)] rounded-xl p-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {TIMEFRAMES.map((tf) => {
            const active = timeframe === tf;
            return (
              <button
                key={tf}
                type="button"
                onClick={() => onTimeframeChange(tf)}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  active
                    ? "bg-[var(--sd-primary)] text-[var(--sd-primary-fg)]"
                    : "bg-[var(--sd-card)] border border-[var(--sd-border)] text-[var(--sd-muted)] hover:text-[var(--sd-fg)]"
                }`}
              >
                {tf}
              </button>
            );
          })}
          {source ? (
            <span className="sd-badge-success text-xs px-2 py-0.5 rounded font-medium ml-1">
              {source}
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="px-2.5 py-1 rounded text-xs font-medium bg-[var(--sd-card)] border border-[var(--sd-border)] text-[var(--sd-fg)] hover:border-[var(--sd-primary)] transition-colors flex items-center gap-1.5 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Yenile
          </button>
          <a
            href={getTradingViewUrl(symbol, market)}
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-1 rounded text-xs font-medium bg-[var(--sd-card)] border border-[var(--sd-border)] text-[var(--sd-fg)] hover:border-[var(--sd-primary)] transition-colors flex items-center gap-1.5"
          >
            TradingView&apos;da Aç
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      <div className="text-xs text-[var(--sd-muted)] tabular-nums flex flex-wrap items-center justify-between gap-2">
        {activeBar ? (
          <span>
            {formatBarTime(activeBar.time)} · O: {formatPrice(activeBar.open)} · H:{" "}
            {formatPrice(activeBar.high)} · L: {formatPrice(activeBar.low)} · C:{" "}
            {formatPrice(activeBar.close)}
          </span>
        ) : (
          <span>Grafik verisi bekleniyor...</span>
        )}
        <span>Yakınlaştır / Kaydır: Fare tekerleği &amp; sürükle</span>
      </div>

      {error ? (
        <div className="h-[340px] flex items-center justify-center rounded-lg border border-[var(--sd-border)] bg-[var(--sd-card)] text-xs text-[var(--sd-error)] px-4 text-center">
          Canlı grafik verisi alınamadı: {error}
        </div>
      ) : candles.length === 0 ? (
        <div className="h-[340px] flex items-center justify-center rounded-lg border border-[var(--sd-border)] bg-[var(--sd-card)] text-xs text-[var(--sd-muted)]">
          Canlı mum verileri yükleniyor...
        </div>
      ) : (
        <div ref={containerRef} className="w-full h-[340px] rounded-lg overflow-hidden" />
      )}
    </div>
  );
}
