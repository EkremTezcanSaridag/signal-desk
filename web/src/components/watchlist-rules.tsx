"use client";

import { useState, type FormEvent } from "react";
import { LineChart, Plus } from "lucide-react";
import { formatPrice } from "@/lib/seed-data";
import type { AlertRules, MarketType, SignalItem, WatchlistItem } from "@/lib/types";

interface WatchlistRulesProps {
  watchlist: WatchlistItem[];
  rules: AlertRules;
  previewSignal: SignalItem;
  onAddSymbol: (symbol: string, market: MarketType) => void;
  onToggleSymbol: (id: string) => void;
  onOpenChart: (symbol: string, market: MarketType) => void;
  onUpdateRules: (next: AlertRules) => void;
}

export function WatchlistRules({
  watchlist,
  rules,
  previewSignal,
  onAddSymbol,
  onToggleSymbol,
  onOpenChart,
  onUpdateRules,
}: WatchlistRulesProps) {
  const [symbolInput, setSymbolInput] = useState("");
  const [marketInput, setMarketInput] = useState<MarketType>("NASDAQ");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = symbolInput.trim().toUpperCase();
    if (!cleaned) return;
    onAddSymbol(cleaned, marketInput);
    setSymbolInput("");
  };

  const dirEmoji = previewSignal.direction === "LONG" ? "🟢 YUKARI KIRILIM" : "🔴 AŞAĞI KIRILIM";
  const telegramPreview = `${dirEmoji} | ${previewSignal.symbol} (${previewSignal.market} · ${previewSignal.timeframe})
Skor: ${previewSignal.score}/100  |  Hacim: ${previewSignal.volRatio}

• Referans Seviye: ${formatPrice(previewSignal.level)}
• Canlı Fiyat: ${formatPrice(previewSignal.price)} (${previewSignal.changePct})
• Haber: ${previewSignal.newsHeadline}`;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div className="lg:col-span-6 bg-[var(--sd-card)] border border-[var(--sd-border)] rounded-xl p-4 space-y-4">
        <div>
          <h2 className="text-sm font-semibold">Takip Edilen Semboller (Watchlist)</h2>
          <p className="text-xs text-[var(--sd-muted)]">
            İstediğiniz hisse veya pariteyi ekleyip tek tıkla canlı grafiğinde açabilirsiniz.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-wrap gap-2">
          <input
            type="text"
            value={symbolInput}
            onChange={(e) => setSymbolInput(e.target.value)}
            placeholder="Örn: AMD, AVAX/USDT..."
            className="flex-1 min-w-[160px] bg-[var(--sd-surface)] border border-[var(--sd-border)] rounded-lg px-3 py-1.5 text-xs text-[var(--sd-fg)] placeholder:text-[var(--sd-muted)] focus:outline-none focus:border-[var(--sd-primary)]"
          />
          <select
            aria-label="Piyasa seçimi"
            value={marketInput}
            onChange={(e) => setMarketInput(e.target.value as MarketType)}
            className="bg-[var(--sd-surface)] border border-[var(--sd-border)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--sd-fg)]"
          >
            <option value="NASDAQ">NASDAQ</option>
            <option value="CRYPTO">CRYPTO</option>
          </select>
          <button
            type="submit"
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--sd-primary)] text-[var(--sd-primary-fg)] flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            Ekle
          </button>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {watchlist.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[var(--sd-surface)] border border-[var(--sd-border)]"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold">{item.symbol}</span>
                  <span className="text-xs text-[var(--sd-muted)]">{item.market}</span>
                </div>
                <div className="text-xs text-[var(--sd-muted)]">TF: {item.timeframes}</div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  title="Canlı grafikte aç"
                  onClick={() => onOpenChart(item.symbol, item.market)}
                  className="p-1.5 rounded-md bg-[var(--sd-card)] border border-[var(--sd-border)] text-[var(--sd-muted)] hover:text-[var(--sd-primary)] hover:border-[var(--sd-primary)] transition-colors"
                >
                  <LineChart className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleSymbol(item.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                    item.active
                      ? "sd-badge-success"
                      : "bg-[var(--sd-card)] border border-[var(--sd-border)] text-[var(--sd-muted)]"
                  }`}
                >
                  {item.active ? "Aktif" : "Pasif"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-6 space-y-4">
        <div className="bg-[var(--sd-card)] border border-[var(--sd-border)] rounded-xl p-4 space-y-3">
          <h2 className="text-sm font-semibold">Sinyal &amp; Filtre Eşik Değerleri</h2>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="font-medium">Minimum Bildirim Skoru</div>
                <div className="text-[var(--sd-muted)]">
                  Bu puanın altındaki sinyaller sadece web&apos;e düşer, Telegram&apos;a atılmaz.
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={50}
                  max={95}
                  value={rules.minAlertScore}
                  onChange={(e) =>
                    onUpdateRules({ ...rules, minAlertScore: Number(e.target.value) })
                  }
                  className="accent-[var(--sd-primary)]"
                />
                <span className="font-mono font-semibold tabular-nums w-8 text-right">
                  {rules.minAlertScore}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 pt-2 border-t border-[var(--sd-border)]">
              <div>
                <div className="font-medium">Minimum Hacim Çarpanı</div>
                <div className="text-[var(--sd-muted)]">
                  Kırılım mumundaki hacim / son 20 mum ortalaması.
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={1.0}
                  max={3.0}
                  step={0.1}
                  value={rules.minVolumeMultiplier}
                  onChange={(e) =>
                    onUpdateRules({ ...rules, minVolumeMultiplier: Number(e.target.value) })
                  }
                  className="accent-[var(--sd-primary)]"
                />
                <span className="font-mono font-semibold tabular-nums w-10 text-right">
                  {rules.minVolumeMultiplier.toFixed(1)}x
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 pt-2 border-t border-[var(--sd-border)]">
              <div>
                <div className="font-medium">Sadece Mum Kapanışında Bildir</div>
                <div className="text-[var(--sd-muted)]">
                  Fitil atıp geri dönen sahte kırılımları azaltır.
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rules.requireCandleClose}
                  onChange={(e) =>
                    onUpdateRules({ ...rules, requireCandleClose: e.target.checked })
                  }
                  className="accent-[var(--sd-primary)] w-4 h-4"
                />
                <span className="font-medium">
                  {rules.requireCandleClose ? "Aktif" : "Pasif"}
                </span>
              </label>
            </div>
          </div>
        </div>

        <div className="bg-[var(--sd-card)] border border-[var(--sd-border)] rounded-xl p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Telegram Bot Mesaj Önizlemesi</h2>
            <span className="sd-badge-primary text-xs px-2 py-0.5 rounded-md">
              Özel Grup Botu
            </span>
          </div>
          <pre className="bg-[var(--sd-surface)] border border-[var(--sd-border)] rounded-lg p-3 text-xs font-mono leading-relaxed whitespace-pre-wrap">
            {telegramPreview}
          </pre>
        </div>
      </div>
    </section>
  );
}
