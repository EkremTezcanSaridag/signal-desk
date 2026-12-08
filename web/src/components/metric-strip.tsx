"use client";

import type { SignalItem, WatchlistItem } from "@/lib/types";

interface MetricStripProps {
  signals: SignalItem[];
  watchlist: WatchlistItem[];
  minAlertScore: number;
}

export function MetricStrip({ signals, watchlist, minAlertScore }: MetricStripProps) {
  const highScoreCount = signals.filter((s) => s.score >= 85).length;
  const cryptoCount = signals.filter((s) => s.market === "CRYPTO").length;
  const nasdaqCount = signals.filter((s) => s.market === "NASDAQ").length;
  const activeSymbols = watchlist.filter((w) => w.active).length;

  return (
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <div className="bg-[var(--sd-card)] border border-[var(--sd-border)] rounded-xl p-3.5">
        <div className="text-xs text-[var(--sd-muted)]">Bugünkü Sinyaller</div>
        <div className="mt-1 flex items-baseline justify-between gap-2">
          <span className="text-xl font-bold tabular-nums">{signals.length}</span>
          <span className="text-xs text-[var(--sd-success)] font-medium">
            {highScoreCount} yüksek skor (85+)
          </span>
        </div>
      </div>

      <div className="bg-[var(--sd-card)] border border-[var(--sd-border)] rounded-xl p-3.5">
        <div className="text-xs text-[var(--sd-muted)]">Kripto / NASDAQ Dağılımı</div>
        <div className="mt-1 flex items-baseline justify-between gap-2">
          <span className="text-xl font-bold tabular-nums">
            {cryptoCount} / {nasdaqCount}
          </span>
          <span className="text-xs text-[var(--sd-muted)]">{activeSymbols} aktif sembol</span>
        </div>
      </div>

      <div className="bg-[var(--sd-card)] border border-[var(--sd-border)] rounded-xl p-3.5">
        <div className="text-xs text-[var(--sd-muted)]">Son 7 Gün Başarı (+4s)</div>
        <div className="mt-1 flex items-baseline justify-between gap-2">
          <span className="text-xl font-bold tabular-nums text-[var(--sd-success)]">%68.4</span>
          <span className="text-xs text-[var(--sd-muted)]">Örnek veri</span>
        </div>
      </div>

      <div className="bg-[var(--sd-card)] border border-[var(--sd-border)] rounded-xl p-3.5">
        <div className="text-xs text-[var(--sd-muted)]">Telegram Bot Durumu</div>
        <div className="mt-1 flex items-baseline justify-between gap-2">
          <span className="text-sm font-semibold text-[var(--sd-warning)]">Kuruluma Hazır</span>
          <span className="text-xs text-[var(--sd-muted)]">Eşik: ≥ {minAlertScore} puan</span>
        </div>
      </div>
    </section>
  );
}
