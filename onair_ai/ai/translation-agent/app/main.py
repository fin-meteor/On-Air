# 1. 표준 라이브러리
import os
from datetime import datetime
from typing import Optional, Dict, Any
import json
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("uvicorn.error")


# 2. 외부 패키지
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

# 3. 프로젝트 내 모듈
from app.core.config import settings
from app.agents.translation_agent import TranslationAgent, PromptConfig, PromptItem
from app.utils.s3_handler import download_from_s3, upload_to_s3
from app.styles import COLORS

# FastAPI 초기화
app = FastAPI(title=settings.APP_NAME)

# 번역 프롬프트 설정
prompts = [
    PromptItem(id=1, style="Literal", description="원문의 구조와 단어를 최대한 유지하여 직역합니다."),
    PromptItem(id=2, style="Natural", description="의미를 유지하되, 대상 언어의 자연스러운 구어체로 의역합니다."),
    PromptItem(id=3, style="Concise", description="핵심 의미만 전달하도록 간결하게 번역합니다.")
]

config = PromptConfig(models=["gpt-4o-mini"], prompts=prompts)

# TranslationAgent 초기화 (앱 시작 시 한 번만)
try:
    translation_agent = TranslationAgent(config)
except Exception as e:
    print(f"{COLORS.FAIL}Failed to initialize TranslationAgent: {e}{COLORS.ENDC}")
    translation_agent = None

# 헬스체크
@app.get("/")
def health_check():
    print(f"{COLORS.OKGREEN}[{datetime.now()}] Health check OK{COLORS.ENDC}")
    return {"status": "ok", "model": "TranslationAgent"}

# 번역 요청 모델
class TranslationRequest(BaseModel):
    user_id: Optional[str] = None
    project_id: Optional[str] = None
    origin_text: Optional[str] = None
    translation_language: str = "en"
    translation_feedback: Optional[Dict[str, Any]] = None

# 번역 API
@app.post("/ai/translation")
async def translate_text(request: TranslationRequest):
    if translation_agent is None:
        raise HTTPException(status_code=500, detail="Translation model not loaded")

    input_text = request.origin_text

    if not input_text:
        raise HTTPException(status_code=400, detail="No input provided (origin_text required)")

    target_language = request.translation_language or "en"

    feedback_candidate_id = None
    feedback_dict = request.translation_feedback

    try:
        # 에이전트 호출
        agent_output = await translation_agent.translate(
            source_script=input_text,
            target_language=target_language,
            feedback_data=feedback_dict
        )

        logger.info("=== Translation Agent Raw Output ===")
        logger.info(json.dumps(agent_output, indent=2, ensure_ascii=False))
    except Exception as e:
        logger.error(f"Translation failed: {e}")
        raise HTTPException(status_code=500, detail=f"Translation failed: {e}")

    # 결과 변환
    formatted_results = []
    for i, result in enumerate(agent_output["results"], start=1):
        translated_candidate_index = (
            feedback_candidate_id if feedback_candidate_id is not None else i
        )
        formatted_results.append({
            "translated_candidate_index": translated_candidate_index,
            "model_name": result.get("model", "gpt-4o-mini"),
            "prompt_info": result.get("prompt_info"),
            "translated_text": result.get("translated_text"),
            **({"status": result["status"]} if "status" in result else {})
        })

    # 최종 응답 구조
    response_data = {
        "user_id": request.user_id,
        "project_id": request.project_id,
        "outputs": {
            "origin_text": agent_output["source_script"],
            "translated_language": target_language,
            "status": "success",
            "results": formatted_results
        }
    }

    return response_data

# 앱 실행
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8003, reload=True)
