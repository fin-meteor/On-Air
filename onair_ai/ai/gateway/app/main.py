# ai/gateway/app/main.py
from fastapi import FastAPI, Request, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
import httpx
from loguru import logger
from app.core.config import settings
import time
from typing import Dict, Any, AsyncGenerator

app = FastAPI(title="AI Agent Gateway", version="1.3.0")

# CORS 허용 (FE 통신 대비)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 각 에이전트 URL 매핑
AGENT_URLS = {
    "translation": settings.TRANSLATE_URL,    # /ai/translation
    "analyze": settings.PROSODY_URL,          # /ai/analyze
    "tts": settings.TTS_URL,                  # /ai/tts
    "similarity": settings.SIMILARITY_URL,    # /ai/similarity
    "quality": settings.QUALITY_URL,          # /ai/quality
    "review": settings.REVIEW_URL,            # /ai/review
}

# 다운스트림 스트리밍을 쓰지 않을 에이전트들
NON_STREAM_AGENTS = {"translation","similarity", "quality", "review"}


@app.get("/health")
async def health():
    return {"status": "ok", "gateway": "running"}


# ===== 디버깅용 헬퍼 =====
SENSITIVE_HEADERS = {"authorization", "cookie", "set-cookie"}


def _redact_headers(headers: Dict[str, Any]) -> Dict[str, Any]:
    safe: Dict[str, Any] = {}
    for k, v in headers.items():
        lk = k.lower()
        if lk in SENSITIVE_HEADERS:
            safe[k] = "***redacted***"
        else:
            safe[k] = v
    return safe


# hop-by-hop / 길이 관련 헤더 (스트리밍 시 문제 될 수 있는 것들)
HOP_BY_HOP_HEADERS = {
    "connection",
    "keep-alive",
    "proxy-authenticate",
    "proxy-authorization",
    "te",
    "trailers",
    "transfer-encoding",
    "upgrade",
}


def _filter_response_headers(headers: Dict[str, Any]) -> Dict[str, Any]:
    """
    StreamingResponse에 넘길 때 문제가 될 수 있는 hop-by-hop / 길이 관련 헤더 제거.
    스트리밍 도중 끊길 수도 있으니 content-length도 제거하는 게 안전하다.
    """
    filtered: Dict[str, Any] = {}
    for k, v in headers.items():
        lk = k.lower()
        if lk in HOP_BY_HOP_HEADERS:
            continue
        if lk == "content-length":
            continue
        filtered[k] = v
    return filtered


async def _iter_agent_response(agent: str, response: httpx.Response) -> AsyncGenerator[bytes, None]:
    """
    Downstream(httpx) 응답을 gateway → 클라이언트로 스트리밍하면서
    ReadError 같은 스트림 예외를 내부에서 처리하는 래퍼.
    (NON_STREAM_AGENTS 외 에이전트에서 사용)
    """
    try:
        async for chunk in response.aiter_raw():
            if chunk:
                yield chunk
    except httpx.ReadError as e:
        cause = getattr(e, "__cause__", None)
        logger.error(
            f"[gateway←{agent}] downstream stream read error: {e!r}, "
            f"cause={repr(cause)}, cause_type={type(cause).__name__ if cause else None}"
        )
        logger.exception(f"[gateway←{agent}] full traceback for downstream stream read error")
    except Exception as e:
        logger.error(f"[gateway←{agent}] unexpected stream error: {e!r}")
        logger.exception(f"[gateway←{agent}] full traceback for unexpected stream error")
    finally:
        try:
            await response.aclose()
        except Exception as e:
            logger.warning(f"[gateway←{agent}] error while closing downstream response: {e!r}")


# =======================


@app.api_route("/ai/{agent}", methods=["GET", "POST", "PUT", "DELETE"])
async def proxy(agent: str, request: Request):
    if agent not in AGENT_URLS:
        raise HTTPException(status_code=404, detail=f"Unknown agent '{agent}'")

    base_url = AGENT_URLS[agent]
    target_url = f"{base_url}{request.url.path}"

    # 요청 헤더 디버깅 (body는 stream이라 직접 안 건드림)
    headers_dict = dict(request.headers)
    redacted_headers = _redact_headers(headers_dict)
    logger.info(
        f"[gateway→{agent}] {request.method} {request.url.path} -> {target_url} | "
        f"headers={redacted_headers}"
    )

    timeout = httpx.Timeout(1800.0, connect=600.0)
    started = time.monotonic()

    # similarity / quality 는 downstream stream=False (통으로 읽기)
    stream_downstream = agent not in NON_STREAM_AGENTS

    async with httpx.AsyncClient(timeout=timeout) as client:
        try:
            req = client.build_request(
                method=request.method,
                url=target_url,
                headers=request.headers.raw,   # 원래 코드 그대로
                content=request.stream(),      # 원래 코드 그대로 (stream 포워딩)
                params=request.query_params,
            )

            response = await client.send(req, stream=stream_downstream)

        except httpx.RequestError as e:
            elapsed = time.monotonic() - started
            logger.error(
                f"[gateway→{agent}] 네트워크 오류 after {elapsed:.3f}s | "
                f"type={type(e).__name__}, detail={repr(e)}"
            )
            raise HTTPException(
                status_code=502,
                detail=f"Connection to agent '{agent}' failed.",
            )

    elapsed = time.monotonic() - started

    # 응답 헤더/상태 디버깅
    resp_headers = dict(response.headers)
    redacted_resp_headers = _redact_headers(resp_headers)
    logger.info(
        f"[gateway←{agent}] status={response.status_code}, "
        f"latency={elapsed:.3f}s, "
        f"content_type={response.headers.get('content-type')}, "
        f"headers={redacted_resp_headers}"
    )

    safe_headers = _filter_response_headers(resp_headers)

    # --- similarity / quality: downstream에서는 전체를 한 번에 읽고,
    #     FE 쪽으로는 여전히 StreamingResponse로 흘려보내기 ---
    if agent in NON_STREAM_AGENTS:
        body_bytes = response.content  # stream=False 이므로 이미 전체 바디가 들어있음

        return StreamingResponse(
            iter([body_bytes]),               # 한 번만 내보내는 간단한 iterator
            status_code=response.status_code,
            headers=safe_headers,
            media_type=response.headers.get("content-type"),
        )

    # --- 그 외 에이전트: 기존처럼 스트리밍 + ReadError 방어 ---
    return StreamingResponse(
        _iter_agent_response(agent, response),
        status_code=response.status_code,
        headers=safe_headers,
        media_type=response.headers.get("content-type"),
    )
