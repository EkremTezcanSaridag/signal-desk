"use client";

import { CheckCircle2, ExternalLink, Send, XCircle } from "lucide-react";
import { formatPrice } from "@/lib/seed-data";
import type {
  MarketChartPayload,
  ReviewTag,
  SignalItem,
  Timeframe,
} from "@/lib/types";
import { BreakoutChart } from "./breakout-chart";

interface SignalDetailProps {
  signal: SignalItem;
  chartData: MarketChartPayload | null;
  chartLoading: boolean;
  chartError: string | null;
  activeTimeframe: Timeframe;
  onTimeframeChange: (tf: Timeframe) => void;
  onRefreshChart: () => void;
  onSendTelegram: (signal: SignalItem) => void;
  onUpdateTag: (id: string, tag: ReviewTag) => void;
  onUpdateNote: (id: string, note: string) => void;
}

export function SignalDetail({
  signal,
  chartData,
  chartLoading,
  chartError,
  activeTimeframe,
  onTimeframeChange,
  onRefreshChart,
  onSendTelegram,
  onUpdateTag,
  onUpdateNote,
}: SignalDetailProps) {
  const dirBadge = signal.direction === "LONG" ? "sd-badge-success" : "sd-badge-error";
  const dirLabel = signal.direction === "LONG" ? "YUKARI" : "AŞAĞI";
  const scoreColor =
    signal.score >= 85
      ? "text-[var(--sd-success)]"
      : signal.score >= 75
        ? "text-[var(--sd-primary)]"
        : "text-[var(--sd-warning)]";
  const newsColor =
    signal.sentiment === "Bullish"
      ? "text-[var(--sd-success)]"
      : signal.sentiment === "Bearish"
        ? "text-[var(--sd-error)]"
        : "text-[var(--sd-muted)]";
  const newsBadge =
    signal.sentiment === "Bullish"
      ? "sd-badge-success"
      : signal.sentiment === "Bearish"
        ? "sd-badge-error"
        : "sd-badge-warning";

  const analysis = chartData?.analysis;
  const livePrice = analysis?.latestPrice ?? signal.price;
  const liveChange =
    analysis != null
      ? `${analysis.changePct >= 0 ? "+" : ""}${analysis.changePct.toFixed(2)}%`
      : signal.changePct;
  const liveLevel = analysis?.breakout?.level ?? analysis?.resistance ?? signal.level;
  const liveVolRatio =
    analysis != null ? `${analysis.volumeMultiplier.toFixed(2)}x Ort.` : signal.volRatio;

  return (
    <div className="lg:col-span-7 space-y-4">
      <div className="bg-[var(--sd-card)] border border-[var(--sd-border)] rounded-xl p-4 space-y-4">
        <div className="flex items-start justify-between gap-4 pb-3 border-b border-[var(--sd-border)]">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold tracking-tight">{signal.symbol}</h2>
              <span className="sd-badge-primary text-xs px-2 py-0.5 rounded-md font-medium">
                {signal.market}
              </span>
              <span className={`${dirBadge} text-xs px-2 py-0.5 rounded-md font-semibold`}>
                {analysis?.breakout ? `${dirLabel} KIRILIM` : `${dirLabel} İZLEME`}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-md bg-[var(--sd-surface)] border border-[var(--sd-border)] text-[var(--sd-muted)]">
                {activeTimeframe}
              </span>
            </div>
            <p className="text-xs text-[var(--sd-muted)]">
              {analysis?.breakout ? analysis.breakout.type : signal.breakoutType} • Referans
              Seviye: {formatPrice(liveLevel)} • Canlı Fiyat: {formatPrice(livePrice)} (
              {liveChange})
            </p>
          </div>

          <div className="text-right shrink-0">
            <div className="text-xs text-[var(--sd-muted)]">Confluence Skoru</div>
            <div className={`text-2xl font-bold tabular-nums ${scoreColor}`}>
              {signal.score} / 100
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="bg-[var(--sd-surface)] border border-[var(--sd-border)] rounded-lg p-2.5">
            <div className="text-xs text-[var(--sd-muted)]">Teknik Skor</div>
            <div className="text-sm font-semibold tabular-nums mt-0.5">
              {analysis?.techScore ?? signal.techScore} / 50
            </div>
          </div>
          <div className="bg-[var(--sd-surface)] border border-[var(--sd-border)] rounded-lg p-2.5">
            <div className="text-xs text-[var(--sd-muted)]">Son Mum Hacmi</div>
            <div className="text-sm font-semibold tabular-nums mt-0.5 text-[var(--sd-primary)]">
              {liveVolRatio}
            </div>
          </div>
          <div className="bg-[var(--sd-surface)] border border-[var(--sd-border)] rounded-lg p-2.5">
            <div className="text-xs text-[var(--sd-muted)]">AI Haber Etkisi</div>
            <div className={`text-sm font-semibold tabular-nums mt-0.5 ${newsColor}`}>
              {signal.newsScore} / 10 ({signal.sentiment})
            </div>
          </div>
        </div>

        <BreakoutChart
          symbol={signal.symbol}
          market={signal.market}
          timeframe={activeTimeframe}
          candles={chartData?.candles ?? []}
          resistance={analysis?.resistance ?? 0}
          support={analysis?.support ?? 0}
          breakout={analysis?.breakout ?? null}
          source={chartData?.source ?? null}
          loading={chartLoading}
          error={chartError}
          onTimeframeChange={onTimeframeChange}
          onRefresh={onRefreshChart}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSendTelegram(signal)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--sd-primary)] text-[var(--sd-primary-fg)] hover:opacity-90 transition-opacity flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              Telegram Grubuna Gönder
            </button>
            <button
              type="button"
              onClick={() => onUpdateTag(signal.id, "Geçerli")}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--sd-surface)] border border-[var(--sd-border)] hover:border-[var(--sd-success)] text-[var(--sd-fg)] transition-colors flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--sd-success)]" />
              Geçerli İşaretle
            </button>
            <button
              type="button"
              onClick={() => onUpdateTag(signal.id, "Fakeout")}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--sd-surface)] border border-[var(--sd-border)] hover:border-[var(--sd-error)] text-[var(--sd-fg)] transition-colors flex items-center gap-1.5"
            >
              <XCircle className="w-3.5 h-3.5 text-[var(--sd-error)]" />
              Fakeout Etiketle
            </button>
          </div>
          <span className="text-xs text-[var(--sd-muted)]">Durum: {signal.tag}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[var(--sd-card)] border border-[var(--sd-border)] rounded-xl p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">Haber &amp; Katalizör Akışı</h3>
            <span className="text-xs text-[var(--sd-muted)]">{signal.newsSource}</span>
          </div>
          <p className="text-xs font-semibold leading-relaxed">{signal.newsHeadline}</p>
          <p className="text-xs text-[var(--sd-muted)] leading-relaxed">{signal.newsSummary}</p>
          <div className="pt-2 border-t border-[var(--sd-border)] flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className={`${newsBadge} px-2 py-0.5 rounded-md font-medium`}>
                Duygu: {signal.sentiment}
              </span>
            </div>
            {signal.newsLink ? (
              <a
                href={signal.newsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--sd-primary)] hover:underline flex items-center gap-1"
              >
                Habere Git <ExternalLink className="w-3 h-3" />
              </a>
            ) : null}
          </div>
        </div>

        <div className="bg-[var(--sd-card)] border border-[var(--sd-border)] rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-semibold">Teknik Kırılım Özeti</h3>
          <ul className="space-y-2 text-xs text-[var(--sd-muted)]">
            {signal.reasons.map((reason) => (
              <li key={reason} className="flex items-start gap-2">
                <span className="text-[var(--sd-success)] font-bold shrink-0">✓</span>
                <span>{reason}</span>
              </li>
            ))}
          </ul>
          <div className="pt-2 border-t border-[var(--sd-border)] space-y-1.5">
            <label htmlFor="duo-note-input" className="block text-xs text-[var(--sd-muted)]">
              Ortak Takip Notu
            </label>
            <input
              id="duo-note-input"
              type="text"
              value={signal.note}
              onChange={(e) => onUpdateNote(signal.id, e.target.value)}
              placeholder="İkiniz için kısa not ekleyin..."
              className="w-full bg-[var(--sd-surface)] border border-[var(--sd-border)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--sd-fg)] focus:outline-none focus:border-[var(--sd-primary)]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
