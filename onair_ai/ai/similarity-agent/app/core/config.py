import os
from pydantic import BaseSettings

class Settings(BaseSettings):
    MODEL_NAME: str = os.getenv("WHISPER_MODEL", "small")
    DEVICE: str = os.getenv("DEVICE", "cuda")
    S3_BUCKET: str = os.getenv("S3_BUCKET", "my-audio-bucket")
    AWS_REGION: str = os.getenv("AWS_REGION", "ap-northeast-2")

settings = Settings()
