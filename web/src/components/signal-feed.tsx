"use client";

import { Search } from "lucide-react";
import { formatPrice } from "@/lib/seed-data";
import type { MarketType, SignalItem } from "@/lib/types";

interface SignalFeedProps {
  signals: SignalItem[];
  selectedId: string;
  marketFilter: "ALL" | MarketType;
  minScore: number;
  searchQuery: string;
  onSelectSignal: (id: string) => void;
  onMarketChange: (market: "ALL" | MarketType) => void;
  onMinScoreChange: (score: number) => void;
  onSearchChange: (q: string) => void;
}

const MARKET_OPTIONS: { value: "ALL" | MarketType; label: string }[] = [
  { value: "ALL", label: "Tümü" },
  { value: "CRYPTO", label: "Kripto" },
  { value: "NASDAQ", label: "NASDAQ" },
];

export function SignalFeed({
  signals,
  selectedId,
  marketFilter,
  minScore,
  searchQuery,
  onSelectSignal,
  onMarketChange,
  onMinScoreChange,
  onSearchChange,
}: SignalFeedProps) {
  return (
    <div className="lg:col-span-5 bg-[var(--sd-card)] border border-[var(--sd-border)] rounded-xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Sinyal Akışı</h2>
        <span className="text-xs text-[var(--sd-muted)]">
          {signals.length} sinyal gösteriliyor
        </span>
      </div>

      <div className="space-y-2 pb-2 border-b border-[var(--sd-border)]">
        <div className="flex flex-wrap items-center gap-1.5">
          {MARKET_OPTIONS.map((opt) => {
            const active = marketFilter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onMarketChange(opt.value)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                  active
                    ? "bg-[var(--sd-primary)] text-[var(--sd-primary-fg)]"
                    : "bg-[var(--sd-surface)] border border-[var(--sd-border)] text-[var(--sd-muted)] hover:text-[var(--sd-fg)]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}

          <select
            aria-label="Minimum skor filtresi"
            value={minScore}
            onChange={(e) => onMinScoreChange(Number(e.target.value))}
            className="ml-auto bg-[var(--sd-surface)] border border-[var(--sd-border)] text-[var(--sd-fg)] rounded-md px-2 py-1 text-xs"
          >
            <option value={0}>Skor: Tümü</option>
            <option value={75}>Skor: 75+</option>
            <option value={85}>Skor: 85+</option>
          </select>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[var(--sd-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Sembol ara (ör. NVDA, BTC, SOL)..."
            className="w-full bg-[var(--sd-surface)] border border-[var(--sd-border)] rounded-lg pl-8 pr-3 py-1.5 text-xs text-[var(--sd-fg)] placeholder:text-[var(--sd-muted)] focus:outline-none focus:border-[var(--sd-primary)]"
          />
        </div>
      </div>

      <div className="space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
        {signals.length === 0 ? (
          <div className="p-6 text-center text-xs text-[var(--sd-muted)] bg-[var(--sd-surface)] rounded-lg border border-[var(--sd-border)]">
            Filtreye uyan sinyal bulunamadı.
          </div>
        ) : (
          signals.map((s) => {
            const isActive = s.id === selectedId;
            const dirBadge = s.direction === "LONG" ? "sd-badge-success" : "sd-badge-error";
            const dirText = s.direction === "LONG" ? "YUKARI" : "AŞAĞI";
            const sentColor =
              s.sentiment === "Bullish"
                ? "text-[var(--sd-success)]"
                : s.sentiment === "Bearish"
                  ? "text-[var(--sd-error)]"
                  : "text-[var(--sd-muted)]";
            const scoreColor =
              s.score >= 85
                ? "text-[var(--sd-success)]"
                : s.score >= 75
                  ? "text-[var(--sd-primary)]"
                  : "text-[var(--sd-warning)]";

            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectSignal(s.id)}
                className={`w-full text-left p-3 rounded-xl border transition-colors ${
                  isActive
                    ? "sd-card-active"
                    : "border-[var(--sd-border)] bg-[var(--sd-surface)] hover:border-[var(--sd-primary)]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-bold">{s.symbol}</span>
                      <span className="text-xs px-1.5 py-0.5 rounded bg-[var(--sd-card)] border border-[var(--sd-border)] text-[var(--sd-muted)]">
                        {s.market}
                      </span>
                      <span className="text-xs px-1.5 py-0.5 rounded bg-[var(--sd-card)] border border-[var(--sd-border)] text-[var(--sd-muted)]">
                        {s.timeframe}
                      </span>
                      <span className={`${dirBadge} text-xs px-1.5 py-0.5 rounded font-medium`}>
                        {dirText}
                      </span>
                    </div>
                    <div className="text-xs font-medium text-[var(--sd-fg)]">
                      {s.breakoutType}
                      {s.price > 0 ? (
                        <span className="text-[var(--sd-muted)] font-normal ml-1.5 tabular-nums">
                          · {formatPrice(s.price)} ({s.changePct})
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className={`text-lg font-bold tabular-nums leading-none ${scoreColor}`}>
                      {s.score}
                    </div>
                    <div className="text-xs text-[var(--sd-muted)] mt-1">{s.timeAgo}</div>
                  </div>
                </div>
                <div className="mt-2 pt-2 border-t border-[var(--sd-border)] flex items-center justify-between gap-2 text-xs">
                  <span className="truncate text-[var(--sd-muted)]">{s.newsHeadline}</span>
                  <span className={`shrink-0 font-medium ${sentColor}`}>
                    Haber: {s.newsScore}/10
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
