# SignalDesk

Kripto ve NASDAQ tarafında teknik kırılımları AI haber/katalizör analiziyle birleştirip skorlayan, iki kişilik özel sinyal terminali ve bildirim botu.

## Proje Yapısı

- `web/` — Next.js (App Router, TypeScript, Tailwind CSS) canlı radar, mum grafiği, izleme listesi ve sinyal geçmişi arayüzü
- `worker/` — Python 3.11+ kırılım dedektörü, AI haber skorlama ve Telegram bildirim worker'ı
- `supabase/schemas/` — Supabase PostgreSQL şema dosyaları (`watchlist_items`, `alert_rules`, `signals`)

## Hızlı Başlangıç

### 1. Web Arayüzü (`web/`)

```bash
cd web
npm install
npm run dev
```

Tarayıcıdan `http://localhost:3000` adresini açın.

### 2. Python Worker (`worker/`)

```bash
cd worker
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python3 -m src.main
```

## Yol Haritası

1. **Arayüz İskeleti (Mevcut):** 3 sekmeli kokpit (Canlı Radar, İzleme Listesi & Kurallar, Sinyal Geçmişi) + etkileşimli mum/hacim kırılım grafiği.
2. **Supabase Bağlantısı:** Next.js Server Route ve Python worker'ın aynı canlı tabloya yazıp okuması.
3. **Canlı Veri Akışı:** Kripto (Binance/Bybit WebSocket/REST) + NASDAQ (Finnhub/Alpaca) + AI haber özeti + ortak Telegram grubu bildirimi.
