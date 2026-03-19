# app/core/config.py
import os
from typing import Literal
from pydantic import BaseModel
from dotenv import load_dotenv

# .env 로드 (GMS_KEY 같은 거 여기서 읽음)
load_dotenv()


class Thresholds(BaseModel):
    # similarity
    SIM_OVERALL_MIN: float = 0.75
    SIM_PITCH_MIN: float = 0.50
    SIM_ENERGY_MIN: float = 0.40
    SIM_PAUSE_MIN: float = 0.85
    SIM_RATE_SIM_MIN: float = 0.80

    # quality
    MOS_MIN: float = 2.0
    MAX_OFFSET_MS: int = 250
    MAX_CLIP_RATE: float = 0.03
    MAX_NOISE: float = 0.30


class ServerConfig(BaseModel):
    HOST: str = "127.0.0.1"       # 필요하면 127.0.0.1로 바꿔
    PORT: int = 8009
    BASE_URL: str = "/ai/review"
    RELOAD: bool = True


class GMSConfig(BaseModel):
    BASE_URL: str = "https://gms.ssafy.io/gmsapi/api.openai.com/v1/chat/completions"
    MODEL: str = "gpt-4.1-mini"
    API_KEY: str | None = os.getenv("GMS_KEY", None)
    MAX_TOKENS: int = 512
    TEMPERATURE: float = 0.35
    ENABLED: bool = True


class Settings(BaseModel):
    app_name: str = "Review Agent"
    version: str = "0.1.0"
    thresholds: Thresholds = Thresholds()
    server: ServerConfig = ServerConfig()
    gms: GMSConfig = GMSConfig()
    policy: Literal["default", "strict", "friendly"] = "default"


settings = Settings()
