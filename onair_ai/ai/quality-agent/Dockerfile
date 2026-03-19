# 1. 베이스 이미지: Python 3.10 공식 이미지를 사용합니다.
FROM python:3.10-slim

# 2. 작업 디렉토리 설정
WORKDIR /app

# 3. (중요!) 시스템 의존성 설치: git(utmosv2 설치용)과 기타 필요 라이브러리를 먼저 설치합니다.
RUN apt-get update && apt-get install -y --no-install-recommends \
    git \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# 4. requirements.txt 복사
COPY requirements.txt .

# 5. pip을 이용해 모든 파이썬 라이브러리를 설치합니다.
RUN pip install --no-cache-dir -r requirements.txt

# 6. 나머지 소스 코드 복사
COPY ./app/ .

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8008"]

# # 7. 'output' 디렉토리 생성
# RUN mkdir -p output

# # 8. 포트 설정
# EXPOSE 8008

# # 9. 환경 변수 설정
# ENV OUTPUT_DIRECTORY=/app/output \
#     PYTHONUNBUFFERED=1

# # 10. 서버 실행
# CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8008"]