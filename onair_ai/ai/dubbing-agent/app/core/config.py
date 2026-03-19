import os
from dotenv import load_dotenv

load_dotenv(override=True)

class Settings:
    GMS_KEY: str = os.getenv("GMS_KEY", "").strip()
    API_KEY: str = os.getenv("API_KEY", "").strip()
    
    BASE_URL: str = "https://api.elevenlabs.io"
    GMS_ENDPOINT: str = "https://gms.ssafy.io/gmsapi/api.openai.com/v1/chat/completions"
    
    APP_TITLE: str = "AI Dubbing API"
    APP_VERSION: str = "1.0.0"
    HOST: str = "0.0.0.0"
    PORT: int = 8014
    
    WORK_DIR: str = "./dubbing_work"
    
    FFMPEG_PATH: str = os.path.expanduser('~/ffmpeg_build/bin/ffmpeg')
    
    def validate(self):
        """환경변수 검증"""
        if not self.GMS_KEY:
            raise ValueError("ERROR: GMS_KEY가 설정되지 않았습니다.")
        if not self.API_KEY:
            raise ValueError("ERROR: API_KEY가 설정되지 않았습니다.")
        print(f"✓ GMS_KEY 로드됨: {self.GMS_KEY[:10]}...")
        print(f"✓ API_KEY 로드됨")

settings = Settings()