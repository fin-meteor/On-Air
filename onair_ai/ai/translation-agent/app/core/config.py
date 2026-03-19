import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    APP_NAME: str = "Translation Agent"
    MODEL_NAME: str = os.getenv("WHISPER_MODEL", "small")
    DEVICE: str = os.getenv("DEVICE", "cuda")
    S3_BUCKET: str = os.getenv("S3_BUCKET", "my-audio-bucket")
    AWS_REGION: str = os.getenv("AWS_REGION", "ap-northeast-2")

settings = Settings()
