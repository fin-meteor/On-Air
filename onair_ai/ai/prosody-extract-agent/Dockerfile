# Conda 환경을 기반으로 하는 Dockerfile
FROM continuumio/miniconda3:latest

WORKDIR /app

RUN apt-get update && apt-get install -y \
    build-essential \
    curl \
    git \
    && rm -rf /var/lib/apt/lists/*

COPY environment.yml .

RUN conda env create -f environment.yml

RUN conda init bash && \
    echo "source activate mfa_py310" >> ~/.bashrc

ENV PATH="/opt/conda/envs/mfa_py310/bin:$PATH" \
    CONDA_PREFIX="/opt/conda/envs/mfa_py310" \
    CONDA_DEFAULT_ENV="mfa_py310"

COPY . .

# MFA 모델 다운로드 (추가!)
RUN bash -c "source activate mfa_py310 && mfa model download acoustic english_mfa"
RUN bash -c "source activate mfa_py310 && mfa model download dictionary english_mfa"
RUN bash -c "source activate mfa_py310 && mfa model download acoustic korean_mfa"
RUN bash -c "source activate mfa_py310 && mfa model download dictionary korean_mfa"

EXPOSE 8004

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8004"]

#@("app", "app\core", "app\agents", "app\utils") | % { "" | Out-File -FilePath "$_\__init__.py" -Encoding UTF8 }
#docker build -t dubbing-api:latest . --no-cache
#docker run -p 8004:8004 --env-file .env prosody-api:latest


