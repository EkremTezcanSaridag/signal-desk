import { NextRequest, NextResponse } from "next/server";
import { fetchMarketChart } from "@/lib/market-data";
import type { MarketType, Timeframe } from "@/lib/types";

export const dynamic = "force-dynamic";

const VALID_TIMEFRAMES = new Set<Timeframe>(["15m", "1h", "4h", "1d"]);

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const symbol = searchParams.get("symbol")?.trim() ?? "";
  const marketParam = searchParams.get("market")?.toUpperCase() ?? "";
  const timeframeParam = (searchParams.get("timeframe") ?? "1h") as Timeframe;

  if (!symbol || symbol.length > 20) {
    return NextResponse.json({ error: "Geçersiz sembol parametresi." }, { status: 400 });
  }
  if (marketParam !== "CRYPTO" && marketParam !== "NASDAQ") {
    return NextResponse.json({ error: "market CRYPTO veya NASDAQ olmalıdır." }, { status: 400 });
  }
  if (!VALID_TIMEFRAMES.has(timeframeParam)) {
    return NextResponse.json(
      { error: "timeframe 15m, 1h, 4h veya 1d olmalıdır." },
      { status: 400 }
    );
  }

  try {
    const payload = await fetchMarketChart(symbol, marketParam as MarketType, timeframeParam);
    return NextResponse.json(payload);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Piyasa verisi alınamadı.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
