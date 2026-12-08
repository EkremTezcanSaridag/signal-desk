import httpx
from .models import Direction, SignalPayload


def format_telegram_message(signal: SignalPayload) -> str:
    """Telegram grubu için okunaklı sinyal mesajı oluşturur."""
    header = "🟢 YUKARI KIRILIM" if signal.direction == Direction.LONG else "🔴 AŞAĞI KIRILIM"
    lines = [
        f"{header} | {signal.symbol} ({signal.market.value} · {signal.timeframe})",
        f"Skor: {signal.total_score}/100  |  Hacim: {signal.volume_multiplier:.1f}x Ort.",
        "",
        f"• Kırılım: {signal.breakout_type} ({signal.level})",
        f"• Fiyat: {signal.price}",
    ]
    if signal.news:
        lines.append(f"• AI Haber ({signal.news.impact_score}/10 {signal.news.sentiment}): {signal.news.headline}")
    return "\n".join(lines)


async def send_telegram_alert(bot_token: str, chat_id: str, signal: SignalPayload) -> bool:
    """Telegram Bot API üzerinden ortak gruba sinyal mesajı yollar."""
    if not bot_token or not chat_id:
        return False

    url = f"https://api.telegram.org/bot{bot_token}/sendMessage"
    payload = {"chat_id": chat_id, "text": format_telegram_message(signal)}
    async with httpx.AsyncClient(timeout=10.0) as client:
        response = await client.post(url, json=payload)
        return response.is_success
