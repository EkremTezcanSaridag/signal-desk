from .models import BreakoutEvent, Candle, Direction, MarketType


def compute_volume_multiplier(candles: list[Candle], lookback: int = 20) -> float:
    """Son mum hacminin önceki mumların ortalamasına oranını hesaplar."""
    if len(candles) < 2:
        return 1.0
    history = candles[:-1][-lookback:]
    avg_vol = sum(c.volume for c in history) / len(history)
    if avg_vol <= 0:
        return 1.0
    return round(candles[-1].volume / avg_vol, 2)


def detect_horizontal_breakout(
    symbol: str,
    market: MarketType,
    timeframe: str,
    candles: list[Candle],
    lookback: int = 20,
    min_volume_multiplier: float = 1.5,
) -> BreakoutEvent | None:
    """Son kapanmış mumun lookback aralığındaki direnç veya desteği hacimli kırıp kırmadığını kontrol eder."""
    if len(candles) < lookback + 1:
        return None

    window = candles[-(lookback + 1) : -1]
    last = candles[-1]
    resistance = max(c.high for c in window)
    support = min(c.low for c in window)
    vol_mult = compute_volume_multiplier(candles, lookback=lookback)

    if vol_mult < min_volume_multiplier:
        return None

    if last.close > resistance:
        tech_score = min(50, int(35 + min(vol_mult - min_volume_multiplier, 1.5) * 10))
        return BreakoutEvent(
            symbol=symbol,
            market=market,
            timeframe=timeframe,
            direction=Direction.LONG,
            breakout_type="Yatay Direnç Kırılımı",
            level=round(resistance, 4),
            price=round(last.close, 4),
            volume_multiplier=vol_mult,
            tech_score=tech_score,
            reasons=[
                f"{timeframe} mum kapanışı {resistance:.2f} direncinin üzerinde gerçekleşti.",
                f"Kırılım mumunda hacim son {lookback} mum ortalamasının {vol_mult:.2f}x katında.",
            ],
        )

    if last.close < support:
        tech_score = min(50, int(35 + min(vol_mult - min_volume_multiplier, 1.5) * 10))
        return BreakoutEvent(
            symbol=symbol,
            market=market,
            timeframe=timeframe,
            direction=Direction.SHORT,
            breakout_type="Yatay Destek Kırılımı",
            level=round(support, 4),
            price=round(last.close, 4),
            volume_multiplier=vol_mult,
            tech_score=tech_score,
            reasons=[
                f"{timeframe} mum kapanışı {support:.2f} desteğinin altında gerçekleşti.",
                f"Kırılım mumunda hacim son {lookback} mum ortalamasının {vol_mult:.2f}x katında.",
            ],
        )

    return None
