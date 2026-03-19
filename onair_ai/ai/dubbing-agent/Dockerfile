# FastAPI 더빙 에이전트 Dockerfile (Conda + environment.yml 기반)
# 
# init: conda env create -f environment.yml
# build: docker build -t dubbing-agent .
# run: docker run -p 8014:8014 --env-file .env dubbing-agent

FROM continuumio/miniconda3:latest

WORKDIR /app

# 시스템 패키지 설치
RUN apt-get update && apt-get install -y \
    build-essential \
    git \
    && rm -rf /var/lib/apt/lists/*

# environment.yml 파일 복사
COPY environment.yml .

# Conda 환경 생성 (environment.yml 사용)
RUN conda env create -f environment.yml

# 프로젝트 파일 복사
COPY . .

# 환경변수 설정
ENV PYTHONUNBUFFERED=1
ENV PATH /opt/conda/envs/mfa_py310/bin:$PATH

# 포트 노출
EXPOSE 8014

# Conda 환경 활성화 후 uvicorn 실행
CMD ["conda", "run", "-n", "mfa_py310", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8014"]
