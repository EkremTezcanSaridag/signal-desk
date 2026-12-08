"use client";

import { Activity, History, SlidersHorizontal } from "lucide-react";
import type { ActiveTab } from "@/lib/types";

interface HeaderBarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
}

const TABS: { id: ActiveTab; label: string; Icon: typeof Activity }[] = [
  { id: "radar", label: "Canlı Radar", Icon: Activity },
  { id: "rules", label: "İzleme Listesi & Kurallar", Icon: SlidersHorizontal },
  { id: "history", label: "Sinyal Geçmişi", Icon: History },
];

export function HeaderBar({ activeTab, onTabChange }: HeaderBarProps) {
  return (
    <header className="bg-[var(--sd-card)] border border-[var(--sd-border)] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[var(--sd-primary)] text-[var(--sd-primary-fg)] flex items-center justify-center font-bold text-sm">
            SD
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-semibold tracking-tight">SignalDesk</h1>
              <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--sd-surface)] border border-[var(--sd-border)] text-[var(--sd-muted)]">
                Duo Terminal
              </span>
            </div>
            <p className="text-xs text-[var(--sd-muted)]">
              Kripto &amp; NASDAQ Teknik Kırılım + AI Haber Radarı
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:ml-4">
          <span className="sd-badge-success text-xs px-2.5 py-1 rounded-full flex items-center gap-1.5 font-medium">
            <span className="w-2 h-2 rounded-full bg-[var(--sd-success)]" />
            Kripto: 7/24 Canlı
          </span>
          <span className="sd-badge-warning text-xs px-2.5 py-1 rounded-full flex items-center gap-1.5 font-medium">
            <span className="w-2 h-2 rounded-full bg-[var(--sd-warning)]" />
            NASDAQ: Seans Takibi (TSİ)
          </span>
        </div>
      </div>

      <nav
        className="flex flex-wrap items-center gap-1.5 bg-[var(--sd-surface)] p-1 rounded-lg border border-[var(--sd-border)]"
        role="tablist"
      >
        {TABS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onTabChange(id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 ${
                isActive
                  ? "bg-[var(--sd-primary)] text-[var(--sd-primary-fg)]"
                  : "text-[var(--sd-muted)] hover:text-[var(--sd-fg)]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
