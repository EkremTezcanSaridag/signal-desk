from datetime import datetime
from enum import Enum
from pydantic import BaseModel, Field


class MarketType(str, Enum):
    CRYPTO = "CRYPTO"
    NASDAQ = "NASDAQ"


class Direction(str, Enum):
    LONG = "LONG"
    SHORT = "SHORT"


class Candle(BaseModel):
    timestamp: datetime
    open: float
    high: float
    low: float
    close: float
    volume: float


class BreakoutEvent(BaseModel):
    symbol: str
    market: MarketType
    timeframe: str
    direction: Direction
    breakout_type: str
    level: float
    price: float
    volume_multiplier: float
    tech_score: int = Field(ge=0, le=50)
    reasons: list[str] = Field(default_factory=list)


class NewsAnalysis(BaseModel):
    headline: str
    summary_tr: str
    source: str
    sentiment: str  # Bullish | Bearish | Nötr
    impact_score: int = Field(ge=1, le=10)


class SignalPayload(BaseModel):
    symbol: str
    market: MarketType
    timeframe: str
    direction: Direction
    breakout_type: str
    level: float
    price: float
    volume_multiplier: float
    tech_score: int
    news_score: int
    total_score: int = Field(ge=0, le=100)
    news: NewsAnalysis | None = None
    reasons: list[str] = Field(default_factory=list)
    created_at: datetime
