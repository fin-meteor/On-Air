import boto3
import json
import re

from fastapi import FastAPI, HTTPException, Body
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
from pydantic import BaseModel

from app.core.config import Config
from app.agents.prosody_agent import ProsodyAgent
from app.styles import SWAGGER_CONFIG

class ProsodyRequest(BaseModel):
    user_id: str
    project_id: str
    origin_text: str
    origin_language: Optional[str] = None
    prefix: str
    key: str
    dubbed_candidate_index: Optional[int] = None

class DubbingResponse(BaseModel):
    user_id: str
    project_id: str
    file_type: str
    s3_key: str
    download_url: str
    dubbed_candidate_index: Optional[int] = None

def detect_language_from_text(text: str) -> str:
    korean_pattern = re.compile(r'[\uac00-\ud7af]')
    korean_count = len(korean_pattern.findall(text))
    
    english_pattern = re.compile(r'[a-zA-Z]+')
    english_words = english_pattern.findall(text)
    english_count = len(english_words)
    
    if korean_count >= english_count:
        return "korean"
    else:
        return "english"


def upload_prosody_to_s3(prosody_json, user_id, project_id, text, dubbed_candidate_index, bucket=None):
  
    s3 = boto3.client(
        "s3",
        aws_access_key_id=Config.AWS_ACCESS_KEY_ID,
        aws_secret_access_key=Config.AWS_SECRET_ACCESS_KEY,
        region_name=Config.AWS_DEFAULT_REGION
    )
    
    if bucket is None:
        bucket = Config.AWS_BUCKET
    
    detected_language = detect_language_from_text(text)
    
    if detected_language == "korean":
        filename = "original_prosody.json"
        file_type = "original"
    else: 
        if dubbed_candidate_index is not None:
            filename = f"dubbing_prosody_{dubbed_candidate_index}.json"
        else:
            filename = "dubbing_prosody.json"
        file_type = "dubbing"
    
    s3_key = f"prosody_json/{user_id}/{project_id}/{filename}"
    
    s3.put_object(
        Bucket=bucket,
        Key=s3_key,
        Body=json.dumps(prosody_json, ensure_ascii=False, indent=2),
        ContentType="application/json"
    )
    
    download_url = f"https://{bucket}.s3.amazonaws.com/{s3_key}"
    
    result_dict = {
        "user_id": user_id,
        "project_id": project_id,
        "file_type": file_type,
        "s3_key": s3_key,
        "download_url": download_url,
    }
    
    if dubbed_candidate_index is not None:
        result_dict["dubbed_candidate_index"] = dubbed_candidate_index
    
    return result_dict

def download_wav_from_s3(bucket, prefix, key):
    s3 = boto3.client(
        "s3",
        aws_access_key_id=Config.AWS_ACCESS_KEY_ID,
        aws_secret_access_key=Config.AWS_SECRET_ACCESS_KEY,
        region_name=Config.AWS_DEFAULT_REGION
    )
    try:
        response = s3.get_object(Bucket=bucket, Key=key)
        return response['Body'].read()
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"S3 파일 다운로드 실패: {str(e)}")


app = FastAPI(
    title=Config.APP_TITLE,
    version=Config.APP_VERSION,
    description="음성에서 운율(Prosody) 정보를 추출하는 API",
    swagger_ui_parameters=SWAGGER_CONFIG.get("swagger_ui_parameters", {})
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=Config.CORS_ORIGINS,
    allow_methods=Config.CORS_METHODS,
    allow_headers=Config.CORS_HEADERS,
)


prosody_agent = ProsodyAgent()


@app.post("/ai/analyze")
async def analyze(request: ProsodyRequest = Body(...)):


    try:
        print(f" Trying to download from S3: prefix={request.prefix}, key={request.key}")
        wav_bytes = download_wav_from_s3(Config.AWS_BUCKET, request.prefix, request.key)
        
        result = await prosody_agent.process_audio(
            wav_bytes=wav_bytes,
            text=request.origin_text,
            basename=None,
            language=request.origin_language,
            allow_overwrite=False
        )
        
        if "detected_language" in result:
            del result["detected_language"]
        if "saved_files" in result:
            del result["saved_files"]
        
        if "pauses" in result:
            new_pauses = []
            for pause_index, pause in enumerate(result["pauses"]):
                new_pause = {
                    "pause_index": pause_index,
                    "start_time": pause.get("start_time"),
                    "end_time": pause.get("end_time"),
                    "duration": pause.get("duration")
                }
                new_pauses.append(new_pause)
            result["pauses"] = new_pauses
        
        output_metadata = upload_prosody_to_s3(
            prosody_json=result,
            user_id=request.user_id,
            project_id=request.project_id,
            text=request.origin_text,
            dubbed_candidate_index=request.dubbed_candidate_index
        )
        return JSONResponse(content=output_metadata)
    
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except FileNotFoundError as e:
        raise HTTPException(status_code=500, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Processing failed: {e}")


@app.get("/health")
def health():
    return {"status": "i am groot"}


# uvicorn app.main:app --host 0.0.0.0 --port 8004 --reload