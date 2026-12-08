from .models import BreakoutEvent, NewsAnalysis, SignalPayload


def score_signal(breakout: BreakoutEvent, news: NewsAnalysis | None) -> int:
    """Teknik kırılım (0-50) ve AI haber etkisini (0-50) birleştirir."""
    if news is None:
        return breakout.tech_score

    aligned = (
        (breakout.direction.value == "LONG" and news.sentiment == "Bullish")
        or (breakout.direction.value == "SHORT" and news.sentiment == "Bearish")
    )
    news_points = news.impact_score * (5 if aligned else 2)
    return max(0, min(100, breakout.tech_score + news_points))


def build_signal_payload(breakout: BreakoutEvent, news: NewsAnalysis | None, created_at) -> SignalPayload:
    total = score_signal(breakout, news)
    reasons = list(breakout.reasons)
    if news is not None:
        reasons.append(f"Haber katalizörü ({news.impact_score}/10 · {news.sentiment}): {news.headline}")

    return SignalPayload(
        symbol=breakout.symbol,
        market=breakout.market,
        timeframe=breakout.timeframe,
        direction=breakout.direction,
        breakout_type=breakout.breakout_type,
        level=breakout.level,
        price=breakout.price,
        volume_multiplier=breakout.volume_multiplier,
        tech_score=breakout.tech_score,
        news_score=news.impact_score if news else 0,
        total_score=total,
        news=news,
        reasons=reasons,
        created_at=created_at,
    )
