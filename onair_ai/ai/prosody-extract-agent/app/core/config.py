import os
from typing import Dict
from dotenv import load_dotenv


load_dotenv()


class Config:
    """애플리케이션 설정"""
    
    APP_TITLE = "Prosody Extraction API"
    APP_VERSION = "1.0.0"
    
    OUTPUT_DIRECTORY = os.getenv("OUTPUT_DIRECTORY", os.path.join(os.getcwd(), "output"))
    
    LANGUAGE_MODELS: Dict = {
        "korean": {
            "acoustic": "korean_mfa",
            "dictionary": "korean_mfa",
            "pitch_floor": 75.0,
            "pitch_ceiling": 300.0,
        },
        "english": {
            "acoustic": "english_mfa",
            "dictionary": "english_mfa",
            "pitch_floor": 50.0,
            "pitch_ceiling": 250.0,
        }
    }
    
    CORS_ORIGINS = ["*"]
    CORS_METHODS = ["POST", "OPTIONS"]
    CORS_HEADERS = ["*"]
    TEMP_DIR_PREFIX = "prosody_"

    AWS_ACCESS_KEY_ID = os.getenv("AWS_ACCESS_KEY_ID")
    AWS_SECRET_ACCESS_KEY = os.getenv("AWS_SECRET_ACCESS_KEY")
    AWS_DEFAULT_REGION = os.getenv("AWS_DEFAULT_REGION", "us-east-1")
    AWS_BUCKET = os.getenv("AWS_BUCKET", "onair-s3-storage-2025")