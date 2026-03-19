# app/main.py
from __future__ import annotations

import os
import logging
from pathlib import Path
from typing import Optional, Any, Dict
from contextlib import asynccontextmanager
from urllib.parse import urlparse

import boto3
from botocore.exceptions import BotoCoreError, ClientError
from fastapi import FastAPI, HTTPException, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

# ---- 내부 모듈 (평가 로직) ----
from agent.mos import MOSModel, evaluate_mos
from agent.wer import WhisperSTT, evaluate_wer
from agent.audio_analysis import analyze_wave_basic

# (선택) 환경설정
try:
    from core.config import settings  # 없어도 동작
except Exception:
    settings = None

logger = logging.getLogger(__name__)

# ---------------------------
# 전역 모델 캐시 (서버 생명주기 동안 1회만 로드)
# ---------------------------
_mos_model: Optional[MOSModel] = None
_stt_model: Optional[WhisperSTT] = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """서버 시작 시 1회 모델 로드, 종료 시 정리."""
    global _mos_model, _stt_model
    try:
        if _mos_model is None:
            _mos_model = MOSModel()      # UTMOSv2
        if _stt_model is None:
            _stt_model = WhisperSTT()    # Whisper large-v3
        logger.info("[quality] Models initialized successfully.")
    except Exception as e:
        logger.exception("[quality] Model initialization failed")
        raise RuntimeError(f"Model initialization failed: {e}") from e

    yield
    # 필요 시 리소스 정리 로직 추가


app = FastAPI(
    title="Dubbing Quality API",
    version="1.0.0",
    description="MOS(Wave quality) + WER 평가 엔드포인트",
    lifespan=lifespan,
)

# ---------------------------
# Validation 에러가 bytes 때문에 500 나는 것 방지
# ---------------------------


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request, exc: RequestValidationError):
    safe_errors = []
    for err in exc.errors():
        ctx = err.get("ctx")
        if ctx:
            for k, v in list(ctx.items()):
                if isinstance(v, (bytes, bytearray)):
                    ctx[k] = str(v)
        safe_errors.append(err)
    return JSONResponse(status_code=422, content={"detail": safe_errors})


# ---------------------------
# 스키마 정의
# ---------------------------


class DQRequest(BaseModel):
    user_id: str
    project_id: str
    dubbed_candidate_index: int

    # prefix는 인터페이스 호환용으로만 유지, 실제 경로 해석에는 사용 X
    prefix: str = Field(
        ...,
        description="(현재는 사용하지 않음) 기존 호환성을 위해 남겨둔 필드",
    )
    key: str = Field(
        ...,
        description="오디오 파일의 전체 경로 또는 S3 object key(또는 URL)",
    )

    translated_text: str = Field(..., description="WER 계산용 참조 텍스트")
    translated_language: Optional[str] = Field(
        None,
        description="STT 언어 코드(예: 'ko', 'en')",
    )


class QualityData(BaseModel):
    mos_score: float
    wer_score: float
    avg_offset_ms: Optional[float] = None
    max_offset_ms: Optional[float] = None
    clip_rate: Optional[float] = None
    noise_hiss: Optional[float] = None
    noise_hum: Optional[float] = None
    speech_rate_wpm: Optional[float] = None


class QualityEnvelope(BaseModel):
    user_id: str
    project_id: str
    dubbed_candidate_index: int
    quality_data: QualityData


# ---------------------------
# S3 관련 설정 & 유틸
# ---------------------------

# settings 또는 환경변수에서 S3 버킷 이름 읽기
S3_BUCKET_NAME = None
if settings is not None and hasattr(settings, "S3_BUCKET_NAME"):
    S3_BUCKET_NAME = settings.S3_BUCKET_NAME
S3_BUCKET_NAME = S3_BUCKET_NAME or os.getenv("S3_BUCKET_NAME")

AWS_REGION = os.getenv("AWS_REGION")
AWS_S3_ENDPOINT = os.getenv("AWS_S3_ENDPOINT")  # MinIO 등 커스텀 엔드포인트 사용 시
TMP_AUDIO_ROOT = Path(os.getenv("TMP_AUDIO_ROOT", "/tmp/quality-audio"))

_s3_client = None


def get_s3_client():
    """지연 초기화 방식의 전역 S3 클라이언트."""
    global _s3_client
    if _s3_client is None:
        kwargs: Dict[str, Any] = {}
        if AWS_REGION:
            kwargs["region_name"] = AWS_REGION
        if AWS_S3_ENDPOINT:
            kwargs["endpoint_url"] = AWS_S3_ENDPOINT
        _s3_client = boto3.client("s3", **kwargs)
        logger.info(f"[quality] S3 client initialized (region={AWS_REGION}, endpoint={AWS_S3_ENDPOINT})")
    return _s3_client


def normalize_key(raw: str) -> str:
    """
    - raw가 'https://...' 같은 URL이면 path 부분만 사용
    - 아니면 raw 그대로 사용
    """
    if raw.startswith("http://") or raw.startswith("https://"):
        parsed = urlparse(raw)
        # 예: 'https://bucket.s3.amazonaws.com/dubbed/.../1_1.wav'
        # → parsed.path = '/dubbed/.../1_1.wav'
        return parsed.path.lstrip("/")  # 앞의 '/' 제거
    return raw


def resolve_audio_path_from_key(key: str) -> Path:
    """
    prefix는 무시하고, key만 사용해서 경로를 해석한다.

    1) key가 로컬 파일 경로로 존재하면: 그걸 그대로 사용
    2) 아니면: S3(BUCKET_NAME)에서 object_key = normalized(key) 로 다운로드해서 사용
       - 로컬 저장 위치: /tmp/quality-audio/<normalized_key>
    """
    # 0. key 정규화
    norm_key = normalize_key(key)
    logger.info(f"[quality] incoming key={key} -> normalized={norm_key}")

    # 1. 로컬 파일로 있는지 먼저 확인
    key_path = Path(norm_key)
    if key_path.exists() and key_path.is_file():
        logger.info(f"[quality] using local file: {key_path}")
        return key_path

    # 2. 로컬에 없으면 S3에서 다운로드
    if not S3_BUCKET_NAME:
        logger.error("[quality] S3_BUCKET_NAME is not configured")
        raise HTTPException(
            status_code=500,
            detail="S3_BUCKET_NAME is not configured (env or settings.S3_BUCKET_NAME)",
        )

    s3_client = get_s3_client()
    object_key = norm_key  # S3 object key 로 사용할 문자열

    local_path = TMP_AUDIO_ROOT / object_key
    local_path.parent.mkdir(parents=True, exist_ok=True)

    logger.info(
        f"[quality] downloading from S3: bucket={S3_BUCKET_NAME}, key={object_key} -> {local_path}"
    )

    try:
        s3_client.download_file(S3_BUCKET_NAME, object_key, str(local_path))
    except (BotoCoreError, ClientError) as e:
        logger.error(
            f"[quality] S3 download failed: bucket={S3_BUCKET_NAME}, key={object_key}, error={e}"
        )
        raise HTTPException(
            status_code=400,
            detail=(
                f"failed to download from s3: "
                f"bucket={S3_BUCKET_NAME}, key={object_key}, error={e}"
            ),
        ) from e

    return local_path


# ---------------------------
# Health
# ---------------------------


@app.get("/health")
def health():
    return {"status": "ok"}


# -------------------------------------------------
# ① key 기반 평가 — POST /ai/quality
# -------------------------------------------------


@app.post("/ai/quality", response_model=QualityEnvelope)
def evaluate_quality_by_path(req: DQRequest):
    """
    요청은 prefix + key 둘 다 받지만,
    실제 경로 해석은 key만 사용한다.
    (key = 전체 경로 또는 S3 object key 또는 URL)
    """
    global _mos_model, _stt_model

    # 오디오 파일 경로 해석 (로컬 또는 S3, key만 사용)
    try:
        audio_path = resolve_audio_path_from_key(req.key)
    except HTTPException:
        # 이미 HTTPException 으로 포장된 경우 그대로 전파
        raise
    except Exception as e:
        logger.exception("[quality] audio path resolve failed")
        raise HTTPException(
            status_code=500,
            detail=f"audio path resolve failed: {e}",
        ) from e

    if not audio_path.exists() or not audio_path.is_file():
        logger.error(f"[quality] audio not found after resolve: {audio_path}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"audio not found (after resolve): {audio_path}",
        )

    # MOS 평가
    try:
        mos = evaluate_mos(str(audio_path), _mos_model)
    except Exception as e:
        logger.exception("[quality] MOS evaluation failed")
        raise HTTPException(
            status_code=500,
            detail=f"MOS evaluation failed: {e}",
        ) from e

    # WER (translated_text 필수)
    if not req.translated_text.strip():
        raise HTTPException(
            status_code=400,
            detail="translated_text must be non-empty",
        )

    try:
        wer_pack: Dict[str, Any] = evaluate_wer(
            str(audio_path),
            req.translated_text,
            stt=_stt_model,
            language=req.translated_language,
        )
        wer = float(wer_pack.get("wer"))
        hyp_text = wer_pack.get("hyp_text")
    except Exception as e:
        logger.exception("[quality] WER evaluation failed")
        raise HTTPException(
            status_code=500,
            detail=f"WER evaluation failed: {e}",
        ) from e

    # 추가 waveform 분석
    extra = analyze_wave_basic(
        str(audio_path),
        hyp_text=hyp_text,
        ref_text=req.translated_text,
    ) or {}

    quality = QualityData(
        mos_score=mos,
        wer_score=wer,
        avg_offset_ms=extra.get("avg_offset_ms"),
        max_offset_ms=extra.get("max_offset_ms"),
        clip_rate=extra.get("clip_rate"),
        noise_hiss=extra.get("noise_hiss"),
        noise_hum=extra.get("noise_hum"),
        speech_rate_wpm=extra.get("speech_rate_wpm"),
    )

    return QualityEnvelope(
        user_id=req.user_id,
        project_id=req.project_id,
        dubbed_candidate_index=req.dubbed_candidate_index,
        quality_data=quality,
    )


# ---------------------------
# 로컬 실행 진입점
# ---------------------------
if __name__ == "__main__":
    host = os.getenv("HOST", "127.0.0.1")
    port = int(os.getenv("PORT", "8008"))
    workers = int(os.getenv("WORKERS", "1"))  # UTMOS 안정성 때문에 1 권장

    import uvicorn

    uvicorn.run(app, host=host, port=port, workers=workers, reload=False)
