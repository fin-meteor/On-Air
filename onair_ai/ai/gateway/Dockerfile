# ai/gateway/Dockerfile
# 1. Python 공식 slim 이미지 사용
FROM python:3.10-slim

# 2. 작업 디렉토리 설정
WORKDIR /app

# 3. requirements.txt 복사 (빌드 캐시 활용)
COPY requirements.txt .

# 4. 의존성 설치
RUN apt-get update \
    && apt-get install -y --no-install-recommends build-essential ffmpeg \
    && pip install --no-cache-dir -r requirements.txt \
    && apt-get purge -y --auto-remove build-essential \
    && rm -rf /var/lib/apt/lists/*

# 5. 전체 앱 코드 복사
COPY app/ ./app

# 6. FastAPI 서버 실행 (게이트웨이 포트 8000)
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]

