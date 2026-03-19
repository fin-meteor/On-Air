FROM pytorch/pytorch:2.1.0-cuda11.8-cudnn8-runtime

# apt가 물어보는 거 없이 자동 진행
ENV DEBIAN_FRONTEND=noninteractive

# 작업 디렉토리
WORKDIR /app

# 1) Ubuntu 기본 미러를 한국 미러로 변경 + ffmpeg 설치
RUN sed -i 's|http://archive.ubuntu.com/ubuntu|http://kr.archive.ubuntu.com/ubuntu|g' /etc/apt/sources.list && \
    apt-get update && \
    apt-get install -y --no-install-recommends ffmpeg && \
    rm -rf /var/lib/apt/lists/*

# 2) Python 패키지 먼저 설치 (requirements.txt는 translation-agent 폴더 안에 있어야 함)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 3) 나머지 애플리케이션 코드 복사
COPY . .

# 4) uvicorn 실행
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8003"]
