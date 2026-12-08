"use client";

import type { HistoryItem } from "@/lib/types";

interface HistoryTableProps {
  history: HistoryItem[];
}

export function HistoryTable({ history }: HistoryTableProps) {
  return (
    <section className="bg-[var(--sd-card)] border border-[var(--sd-border)] rounded-xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold">Geçmiş Sinyaller &amp; Sonuç Takibi</h2>
          <p className="text-xs text-[var(--sd-muted)]">
            Kuralların performansını ölçmek için sinyal sonrası fiyat değişimi takip edilir.
          </p>
        </div>
        <span className="sd-badge-success text-xs px-2.5 py-1 rounded-full font-medium">
          Örnek Ortalama (+4s): +2.1%
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[var(--sd-border)] text-[var(--sd-muted)]">
              <th className="py-2.5 px-3 font-medium">Tarih</th>
              <th className="py-2.5 px-3 font-medium">Sembol</th>
              <th className="py-2.5 px-3 font-medium">Piyasa / TF</th>
              <th className="py-2.5 px-3 font-medium">Kırılım Türü</th>
              <th className="py-2.5 px-3 font-medium">Skor</th>
              <th className="py-2.5 px-3 font-medium">Sinyal Fiyatı</th>
              <th className="py-2.5 px-3 font-medium">+4 Saat</th>
              <th className="py-2.5 px-3 font-medium">+24 Saat</th>
              <th className="py-2.5 px-3 font-medium">Değerlendirme</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--sd-border)]">
            {history.map((row) => {
              const badge = row.status === "Başarılı" ? "sd-badge-success" : "sd-badge-error";
              const h4Color = row.h4.startsWith("+")
                ? "text-[var(--sd-success)]"
                : "text-[var(--sd-error)]";
              const h24Color = row.h24.startsWith("+")
                ? "text-[var(--sd-success)]"
                : "text-[var(--sd-error)]";

              return (
                <tr key={row.id}>
                  <td className="py-2.5 px-3 text-[var(--sd-muted)] tabular-nums">{row.date}</td>
                  <td className="py-2.5 px-3 font-bold">{row.symbol}</td>
                  <td className="py-2.5 px-3 text-[var(--sd-muted)]">{row.market}</td>
                  <td className="py-2.5 px-3">{row.type}</td>
                  <td className="py-2.5 px-3 font-semibold tabular-nums">{row.score}</td>
                  <td className="py-2.5 px-3 tabular-nums">{row.entry}</td>
                  <td className={`py-2.5 px-3 font-medium tabular-nums ${h4Color}`}>{row.h4}</td>
                  <td className={`py-2.5 px-3 font-medium tabular-nums ${h24Color}`}>{row.h24}</td>
                  <td className="py-2.5 px-3">
                    <span className={`${badge} px-2 py-0.5 rounded-md font-medium`}>
                      {row.status}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
