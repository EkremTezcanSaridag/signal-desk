from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Worker ortam değişkenleri ve varsayılan eşik ayarları."""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    supabase_url: str = ""
    supabase_secret_key: str = ""
    telegram_bot_token: str = ""
    telegram_chat_id: str = ""
    gemini_api_key: str = ""
    finnhub_api_key: str = ""
    cryptopanic_api_key: str = ""

    min_alert_score: int = 75
    min_volume_multiplier: float = 1.5
    require_candle_close: bool = True


settings = Settings()
