# ai/gateway/app/core/config.py
import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    TRANSLATE_URL: str = os.getenv("TRANSLATE_URL", "http://translation-agent:8003")
    PROSODY_URL: str = os.getenv("PROSODY_URL", "http://prosody-agent:8004")
    TTS_URL: str = os.getenv("TTS_URL", "http://dubbing-agent:8014")
    SIMILARITY_URL: str = os.getenv("SIMILARITY_URL", "http://similarity-agent:8007")
    QUALITY_URL: str = os.getenv("QUALITY_URL", "http://quality-agent:8008")
    REVIEW_URL: str = os.getenv("REVIEW_URL", "http://review-agent:8009")

settings = Settings()
