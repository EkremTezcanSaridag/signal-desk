from datetime import datetime, timezone

from .breakout_detector import detect_horizontal_breakout
from .config import settings
from .models import Candle, MarketType
from .news_analyzer import build_signal_payload
from .notifier import format_telegram_message


def run_demo_check() -> None:
    """Örnek mum verisiyle kırılım dedektörünü yerel olarak test eder."""
    now = datetime.now(timezone.utc)
    sample_candles = [
        Candle(timestamp=now, open=100 + i * 0.2, high=101 + i * 0.2, low=99.5, close=100.5 + i * 0.15, volume=1000)
        for i in range(20)
    ]
    sample_candles.append(
        Candle(timestamp=now, open=104.5, high=107.2, low=104.2, close=106.8, volume=2400)
    )

    event = detect_horizontal_breakout(
        symbol="NVDA",
        market=MarketType.NASDAQ,
        timeframe="15m",
        candles=sample_candles,
        min_volume_multiplier=settings.min_volume_multiplier,
    )
    if event is None:
        print("Kırılım tespit edilmedi.")
        return

    signal = build_signal_payload(event, news=None, created_at=now)
    print(format_telegram_message(signal))


if __name__ == "__main__":
    run_demo_check()
