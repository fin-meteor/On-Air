import os
import json
from typing import Optional, List
from contextlib import asynccontextmanager

import boto3
import tempfile
import shutil
from dotenv import load_dotenv
load_dotenv()
import logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger(__name__)

from fastapi import FastAPI, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from agents.evaluator_agent_json import ProsodySimilarityEvaluator, InvalidProsodyDataError

_similarity_evaluator: Optional[ProsodySimilarityEvaluator] = None

def download_from_s3(bucket, key, local_path):
    """S3에서 파일 다운로드"""
    s3 = boto3.client("s3")
    try:
        s3.download_file(bucket, key, local_path)
        return True
    except Exception as e:
        msg = f"S3 다운로드 실패: Bucket={bucket}, Key={key}, Error={str(e)}"
        logger.error(msg)
        raise HTTPException(status_code=400, detail=msg)

def replace_none_with_zero(data):
    if isinstance(data, dict):
        return {k: replace_none_with_zero(v) for k, v in data.items()}
    elif isinstance(data, list):
        return [replace_none_with_zero(v) for v in data]
    elif data is None:
        return 0.0
    else:
        return data

@asynccontextmanager
async def lifespan(app: FastAPI):
    """서버 시작 시 평가기 객체를 한 번만 생성합니다."""
    global _similarity_evaluator
    if _similarity_evaluator is None:
        _similarity_evaluator = ProsodySimilarityEvaluator()
    yield

app = FastAPI(
    title="AI Speech Similarity API",
    version="6.1.0",
    description="원본과 더빙 음성의 Prosody 데이터를 비교하여 유사도 점수와 피드백을 반환합니다.",
    lifespan=lifespan
)

# --- 입력(Request) 모델 ---
class SimilarityRequest(BaseModel):
    """API가 받을 요청의 구조를 정의합니다."""
    user_id: str
    project_id: str
    dubbed_candidate_index: int
    original_s3_key : str
    dubbing_s3_key : str

    #original_prosody_data: str
    #dubbing_prosody_data: str

# --- 출력(Response) 모델 ---
class Scores(BaseModel):
    """유사도 점수들을 담는 객체입니다."""
    rate_similarity: float
    pitch_similarity: float
    energy_similarity: float
    pause_similarity: float
    overall_score: float

class FeedbackPoint(BaseModel):
    """개별 피드백 항목을 담는 객체입니다."""
    dub_word: str
    rate_suggestion: Optional[str] = None
    rate_ref_value: Optional[float] = None
    rate_dub_value: Optional[float] = None
    pitch_suggestion: Optional[str] = None
    pitch_ref_value: Optional[float] = None
    pitch_dub_value: Optional[float] = None
    pause_suggestion: Optional[str] = None
    pause_ref_value: Optional[float] = None
    pause_dub_value: Optional[float] = None
    # pause_delta는 명세에 따라 제거

class DetailedFeedback(BaseModel):
    """상세 피드백 전체 목록입니다."""
    feedback_points: List[FeedbackPoint]

class SimilarityData(BaseModel):
    """평가 결과 전체를 담는 최상위 객체입니다."""
    scores: Scores
    detailed_feedback: Optional[DetailedFeedback] = None

class SimilarityResponse(BaseModel):
    """API의 최종 응답 구조를 정의합니다."""
    user_id: str
    project_id: str
    dubbed_candidate_index: str
    similarity_data: SimilarityData

@app.post("/ai/similarity", response_model=SimilarityResponse, response_model_exclude_none=True)
async def evaluate_similarity(request: SimilarityRequest):
    temp_dir = tempfile.mkdtemp()

    try:
        """Prosody 데이터를 받아 유사도를 평가하고 결과를 반환합니다."""
        global _similarity_evaluator
        if not _similarity_evaluator:
            raise HTTPException(status_code=500, detail="서버 내부 오류: 평가기가 초기화되지 않았습니다.")
        
        original_prosody_path = os.path.join(temp_dir, "original_prosody.json")
        download_from_s3("onair-s3-storage-2025", request.original_s3_key, original_prosody_path)
        logger.info(f"✅ Original Prosody JSON 다운로드")

        dubbing_prosody_path = os.path.join(temp_dir, "dubbing_prosody.json")
        download_from_s3("onair-s3-storage-2025", request.dubbing_s3_key, dubbing_prosody_path)
        logger.info(f"✅ Dubbing Prosody JSON 다운로드")
        
        try:
            #ref_data = json.loads(request.original_prosody_data)
            #dub_data = json.loads(request.dubbing_prosody_data)
            with open(original_prosody_path, "r", encoding="utf-8") as f:
                ref_data = json.load(f)
            
            with open(dubbing_prosody_path, "r", encoding="utf-8") as f:
                dub_data = json.load(f)

            ref_data = replace_none_with_zero(ref_data)
            dub_data = replace_none_with_zero(dub_data)
        except json.JSONDecodeError as e:
            raise HTTPException(status_code=400, detail=f"입력 데이터가 유효한 JSON 형식이 아닙니다: {e}")

        try:
            result_data = _similarity_evaluator.evaluate(ref_data, dub_data)
        except InvalidProsodyDataError as e:
            raise HTTPException(status_code=400, detail=str(e))
        
        # 상세 피드백이 비어있으면 키를 생략
        if "detailed_feedback" in result_data and not result_data["detailed_feedback"].get("feedback_points"):
            del result_data["detailed_feedback"]

        final_response_data = {
            "user_id": request.user_id,
            "project_id": request.project_id,
            "dubbed_candidate_index": request.dubbed_candidate_index,
            "similarity_data": result_data
        }
        
        return JSONResponse(content=final_response_data)
    finally:
        shutil.rmtree(temp_dir, ignore_errors=True)