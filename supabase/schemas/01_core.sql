-- SignalDesk Temel Veritabanı Şeması (Supabase / PostgreSQL)
-- Supabase Postgres En İyi Uygulamalarına uygundur (bigint identity, timestamptz, numeric, RLS)

create table if not exists public.watchlist_items (
  id bigint generated always as identity primary key,
  symbol text not null,
  market text not null check (market in ('CRYPTO', 'NASDAQ')),
  timeframes text[] not null default array['15m', '1h'],
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (symbol, market)
);

create table if not exists public.alert_rules (
  id bigint generated always as identity primary key,
  min_alert_score integer not null default 75 check (min_alert_score between 0 and 100),
  min_volume_multiplier numeric(5, 2) not null default 1.50 check (min_volume_multiplier >= 1.00),
  require_candle_close boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.signals (
  id bigint generated always as identity primary key,
  symbol text not null,
  market text not null check (market in ('CRYPTO', 'NASDAQ')),
  timeframe text not null,
  direction text not null check (direction in ('LONG', 'SHORT')),
  breakout_type text not null,
  breakout_level numeric(18, 6) not null,
  signal_price numeric(18, 6) not null,
  volume_multiplier numeric(6, 2) not null,
  tech_score integer not null check (tech_score between 0 and 50),
  news_score integer not null default 0 check (news_score between 0 and 10),
  total_score integer not null check (total_score between 0 and 100),
  sentiment text not null default 'Nötr' check (sentiment in ('Bullish', 'Bearish', 'Nötr')),
  news_headline text,
  news_summary_tr text,
  news_source text,
  reasons jsonb not null default '[]'::jsonb,
  candles jsonb not null default '[]'::jsonb,
  breakout_index integer not null default 0,
  duo_note text default '',
  review_tag text not null default 'İnceleniyor' check (review_tag in ('İnceleniyor', 'Geçerli', 'Fakeout')),
  return_4h_pct numeric(8, 2),
  return_24h_pct numeric(8, 2),
  created_at timestamptz not null default now()
);

create index if not exists idx_signals_created_at on public.signals (created_at desc);
create index if not exists idx_signals_market_score on public.signals (market, total_score desc);

-- Exposed public şemada RLS zorunluluğu (Sunucu/Next.js Server Route & Python Secret Key üzerinden erişim;
-- Auth eklendiğinde authenticated kullanıcılar için politika genişletilebilir).
alter table public.watchlist_items enable row level security;
alter table public.alert_rules enable row level security;
alter table public.signals enable row level security;
