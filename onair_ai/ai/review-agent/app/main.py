# app/main.py
import os
import sys

# ── 패키지 경로 보정 ───────────────────────────────
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(CURRENT_DIR)
if PROJECT_ROOT not in sys.path:
    sys.path.append(PROJECT_ROOT)
# ────────────────────────────────────────────────

from fastapi import FastAPI
import uvicorn

from app.core.config import settings
from app.services.review_service import router as review_router

app = FastAPI(
    title=settings.app_name,
    version=settings.version,
)

# /review 로 공개
app.include_router(review_router, prefix=settings.server.BASE_URL, tags=["review"])


if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host=settings.server.HOST,
        port=settings.server.PORT,
        reload=settings.server.RELOAD,
        log_level="info",
    )
