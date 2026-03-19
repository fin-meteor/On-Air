# import boto3
# import json
# import shutil
# import tempfile
# import os
# import librosa
# import numpy as np
# from fastapi import FastAPI, HTTPException, Body
# from fastapi.responses import JSONResponse
# from pydantic import BaseModel
# from typing import List, Optional
# from pydub import AudioSegment
# from pydub.effects import normalize
# from typing import List, Optional


# from app.core.config import settings
# from app.agents.dubbing_agent import DubbingAgent
# from app.utils.text_utils import calculate_block_ranges_from_korean_indices, split_text_with_korean_mapping
# from app.utils.audio_utils import (
#     silent_audio,
#     remove_leading_trailing_silence,
#     adjust_speaking_rate_atempo,
#     adjust_pitch_with_librosa,        # ★ 추가
#     adjust_energy,                    # ★ 추가
#     extract_prosody_adjustments,      # ★ 추가
#     match_segment_to_feedback         # ★ 추가
# )

# settings.validate()

# app = FastAPI(title=settings.APP_TITLE, version=settings.APP_VERSION)
# dubbing_agent = DubbingAgent()

# LOCAL_OUTPUT_DIR = "./output"
# os.makedirs(LOCAL_OUTPUT_DIR, exist_ok=True)


# class S3File(BaseModel):
#     prefix: str
#     key: str


# class DubbingRequest(BaseModel):
#     user_id: str
#     project_id: str
#     dubbed_candidate_index: int
#     translated_candidate_index: int
#     translated_text: str
#     s3_vocal: List[S3File]
#     s3_json: List[S3File]
#     # 아래 두개 삭제가능성 textgrid 테스트용
#     s3_textgrid: Optional[List[S3File]] = None
#     use_textgrid: bool = False
#     prosody_feedback: Optional[str] = None
  


# def download_from_s3(bucket, prefix, key, local_path):
#     s3 = boto3.client("s3")
#     try:
#         full_s3_key = f"{prefix}/{key}"
#         s3.download_file(bucket, full_s3_key, local_path)
#         return True
#     except Exception as e:
#         raise HTTPException(status_code=400, detail=f"S3 다운로드 실패: {str(e)}")

# def get_prosody_variations(dubbed_candidate_index: int) -> dict:
#     """dubbed_candidate_index에 따른 prosody 변화 설정"""
#     variations = {
#         0: {
#             "pitch_factor": 1.0,      # 변화 없음
#             "energy_factor": 1.0,     # 변화 없음
#             "description": "Original"
#         },
#         1: {
#             "pitch_factor": 1.025,    # +2.5% 
#             "energy_factor": 1.03,    # +3%
#             "description": "Mild variation"
#         },
#         2: {
#             "pitch_factor": 0.97,     # -3%
#             "energy_factor": 0.95,    # -5%
#             "description": "Strong variation"
#         }
#     }
#     return variations.get(dubbed_candidate_index, variations[0])




# def upload_to_s3(local_path, user_id, project_id, dubbed_candidate_index, translated_candidate_index, 
#                   bucket="onair-s3-storage-2025", s3_folder="dubbed"):
#     s3 = boto3.client("s3")
    
#     file_name = f"{dubbed_candidate_index}_{translated_candidate_index}.wav"
    
#     s3_key = f"{s3_folder}/{user_id}/{project_id}/{file_name}"
    
#     s3.upload_file(local_path, bucket, s3_key)
#     s3_url = f"https://{bucket}.s3.amazonaws.com/{s3_key}"
#     return s3_url, s3_key


# def save_to_local(local_path, dubbed_candidate_index, translated_candidate_index):
    
#     local_dir = os.path.join(LOCAL_OUTPUT_DIR)
#     os.makedirs(local_dir, exist_ok=True)
    
#     file_name = f"{dubbed_candidate_index}_{translated_candidate_index}.wav"
#     local_output_path = os.path.join(local_dir, file_name)
    
#     shutil.copy(local_path, local_output_path)
    
#     return local_output_path


# @app.post("/ai/tts")
# async def create_dubbing(request: DubbingRequest = Body(...)):
#     try:
#         temp_dir = tempfile.mkdtemp()
#         try:
#             if not request.s3_vocal or not request.s3_json:
#                 raise HTTPException(status_code=400, detail="s3_vocal과 s3_json은 필수입니다")

#             # ★ 음성 파일 다운로드
#             vocal_file = request.s3_vocal[0]
#             wav_path = os.path.join(temp_dir, "source.wav")
#             download_from_s3("onair-s3-storage-2025", vocal_file.prefix, vocal_file.key, wav_path)

#             # ★ Prosody JSON 다운로드
#             json_file = request.s3_json[0]
#             prosody_path = os.path.join(temp_dir, "prosody.json")
#             download_from_s3("onair-s3-storage-2025", json_file.prefix, json_file.key, prosody_path)

#             with open(prosody_path, "r") as f:
#                 prosody_data = json.load(f)

#             # ★ TextGrid 다운로드 & 파싱 (선택)
#             textgrid_data = None
#             if request.use_textgrid and request.s3_textgrid:
#                 textgrid_path = os.path.join(temp_dir, "alignment.TextGrid")
#                 try:
#                     tg_file = request.s3_textgrid[0]
#                     download_from_s3("onair-s3-storage-2025", tg_file.prefix, tg_file.key, textgrid_path)
#                     # textgrid_data = parse_textgrid(textgrid_path)
#                     # print(f"✅ TextGrid 파싱 완료")
#                 except Exception as e:
#                     print(f"⚠️ TextGrid 파싱 실패: {e}")
#                     textgrid_data = None

#             # ★ 블록 계산
#             pauses = prosody_data.get("pauses", [])
#             num_blocks = len(pauses) + 1

#             block_ranges = calculate_block_ranges_from_korean_indices(request.translated_text, prosody_data)
#             english_blocks = split_text_with_korean_mapping(request.translated_text, block_ranges)

#             if len(english_blocks) != num_blocks:
#                 raise Exception(f"블록 개수 불일치: {len(english_blocks)} != {num_blocks}")

#             job_id = f"{request.user_id}_{request.project_id}_{request.dubbed_candidate_index}_{request.translated_candidate_index}"
#             output_wav = os.path.join(temp_dir, f"dubbed_{job_id}.wav")

#             # ★ 음성 복제
#             voice_name = f"clone_{job_id}"
#             voice_id = dubbing_agent.clone_voice(voice_name, [wav_path], f"Voice for {request.user_id}")

#             # ★ Duration 계산
#             block_durations, pauses_data, korean_pause_duration, total_korean_duration = \
#                 dubbing_agent.calculate_block_speaking_rate_duration(prosody_data, english_blocks)

#             pause_ms_list = []
#             for pause in pauses_data:
#                 pause_duration = pause.get("duration", 0.5)
#                 pause_ms = int(pause_duration * 1000 * 0.95)
#                 pause_ms = min(max(pause_ms, 100), 2500)
#                 pause_ms_list.append(pause_ms)

#             # ✅ adjusted_block_durations 처음부터 정의 (TextGrid 여부와 무관)
#             adjusted_block_durations = block_durations.copy() if block_durations else []

#             # ★ leading silence 추출
#             korean_segments = prosody_data.get("segments", [])
#             leading_silence_ms = 0
#             if korean_segments:
#                 first_word_start = korean_segments[0].get("start_time", 0.0)
#                 leading_silence_ms = int(first_word_start * 1000)

#             # ★ 피드백 파싱 (블록 루프 전에 추가)
#             prosody_feedback_text = request.prosody_feedback if hasattr(request, 'prosody_feedback') and request.prosody_feedback else ""
#             feedback_adjustments = extract_prosody_adjustments(prosody_feedback_text, korean_segments)
#             print(f"📝 파싱된 피드백 조정값: {feedback_adjustments}")

#             # ★ 오디오 세그먼트 생성
#             segments = []

#             # leading silence 추가
#             if leading_silence_ms > 0:
#                 segments.append(silent_audio(leading_silence_ms))

#             # ★ 각 블록 생성 (세그먼트 프로소디 피드백 적용)
#             for i, (block, target_duration) in enumerate(zip(english_blocks, adjusted_block_durations)):
#                 try:
#                     print(f"\n📍 Block {i}: '{block}' ({target_duration:.3f}초)")

#                     # 1️⃣ 블록 전체를 한번에 TTS 생성 (단어 분할 X)
#                     block_audio = dubbing_agent.tts_block(
#                         voice_id, 
#                         block,
#                         file_prefix=os.path.join(temp_dir, f"block_{i}")
#                     )
#                     block_audio = remove_leading_trailing_silence(block_audio, silence_thresh=-45)
#                     print(f"  ✓ TTS 생성 완료")
                    
#                     # 2️⃣ 피드백이 있으면 블록 전체에 적용
#                     block_adjustments = match_segment_to_feedback(block, feedback_adjustments)
                    
#                     # 3️⃣ Pitch 조정 (블록 전체)
#                     if "pitch" in block_adjustments and block_adjustments["pitch"]:
#                         target_pitch = block_adjustments["pitch"]
#                         block_audio = adjust_pitch_with_librosa(
#                             block_audio, 
#                             target_pitch, 
#                             reference_pitch=100.0
#                         )
#                         print(f"  ✓ Pitch 조정 → {target_pitch}")
                    
#                     # 4️⃣ Energy 조정 (블록 전체)
#                     if "energy" in block_adjustments and block_adjustments["energy"]:
#                         target_energy = block_adjustments["energy"]
#                         block_audio = adjust_energy(
#                             block_audio, 
#                             target_energy, 
#                             reference_energy=64.0
#                         )
#                         print(f"  ✓ Energy 조정 → {target_energy}")
                    
#                     # 5️⃣ Speaking rate 조정 (블록 duration에 맞춤)
#                     block_audio = remove_leading_trailing_silence(block_audio, silence_thresh=-45)
#                     block_audio, tempo_info = adjust_speaking_rate_atempo(
#                         block_audio, 
#                         target_duration, 
#                         settings.FFMPEG_PATH, 
#                         debug_prefix=f"block_{i}"
#                     )
#                     print(f"  ✓ Speaking rate 조정: {tempo_info}")
                    
#                     block_audio = normalize(block_audio)
#                     segments.append(block_audio)
                    
#                     print(f"✅ Block {i} 완료: '{block}'")
                    
#                 except Exception as e:
#                     print(f"❌ Block {i} 처리 실패: {e}")
#                     import traceback
#                     traceback.print_exc()
#                     seg_audio = silent_audio(int(target_duration * 1000))
#                     segments.append(seg_audio)

#                 # Pause 추가
#                 if i < len(pause_ms_list):
#                     pause_ms = pause_ms_list[i]
#                     segments.append(silent_audio(pause_ms))
#                     print(f"  ⏸️ Pause: {pause_ms}ms")

#             # ★ 최종 합성
#             print(f"\n🎼 최종 오디오 합성...")
#             if segments:
#                 result = segments[0]
#                 for seg in segments[1:]:
#                     result += seg
#             else:
#                 result = silent_audio(1000)

#             result = normalize(result)
#             result.export(output_wav, format="wav")
#             print(f"✅ 오디오 저장 완료: {output_wav}")

#             # ★ 로컬 저장 & S3 업로드
#             local_path = save_to_local(
#                 output_wav,
#                 dubbed_candidate_index=request.dubbed_candidate_index,
#                 translated_candidate_index=request.translated_candidate_index
#             )

#             output_s3_url, s3_key = upload_to_s3(
#                 output_wav,
#                 user_id=request.user_id,
#                 project_id=request.project_id,
#                 dubbed_candidate_index=request.dubbed_candidate_index,
#                 translated_candidate_index=request.translated_candidate_index,
#                 bucket="onair-s3-storage-2025",
#                 s3_folder="dubbed"
#             )

#             return {
#                 "user_id": request.user_id,
#                 "project_id": request.project_id,
#                 "dubbed_candidate_index": request.dubbed_candidate_index,
#                 "translated_candidate_index": request.translated_candidate_index,
#                 "file_type": "dubbed_audio",
#                 "s3_key": s3_key,
#                 "download_url": output_s3_url,
#             }

#         finally:
#             shutil.rmtree(temp_dir, ignore_errors=True)

#     except ValueError as e:
#         print(f"❌ ValueError: {e}")
#         raise HTTPException(status_code=400, detail=str(e))
#     except FileNotFoundError as e:
#         print(f"❌ FileNotFoundError: {e}")
#         raise HTTPException(status_code=500, detail=str(e))
#     except Exception as e:
#         print(f"❌ 예상 못한 오류: {e}")
#         import traceback
#         traceback.print_exc()
#         raise HTTPException(status_code=500, detail=f"더빙 실패: {e}")

# @app.get("/health")
# async def health_check():
#     return {"status": "healthy", "version": settings.APP_VERSION}


# if __name__ == "__main__":
#     import uvicorn
#     uvicorn.run(app, host=settings.HOST, port=settings.PORT)

import os
from dotenv import load_dotenv
load_dotenv()

import boto3
import json
import shutil
import tempfile
import librosa
import numpy as np
import hashlib
import datetime
import re

from fastapi import FastAPI, HTTPException, Body
from pydantic import BaseModel
from typing import List, Optional
from pydub import AudioSegment
from pydub.effects import normalize

from app.core.config import settings
from app.agents.dubbing_agent import DubbingAgent
from app.utils.text_utils import (
    calculate_block_ranges_from_korean_indices,
    split_text_with_korean_mapping
)
from app.utils.audio_utils import (
    silent_audio,
    remove_leading_trailing_silence,
    adjust_speaking_rate_atempo,
    adjust_energy,
    adjust_pitch_with_librosa,
    extract_prosody_adjustments,
    match_segment_to_feedback,
    extract_word_level_adjustments,  # ← 추가
    adjust_block_with_word_level_feedback,  # ← 추가
    map_korean_prosody_to_block,  # ← 추가
    apply_block_prosody_matching,  # ← 추가
    TTS_Cache,
    extract_pause_adjustments,  # ← 추가
    adjust_pitch_word_level,  # ← 추가 (또는 adjust_pitch_word_level_aggressive 사용)
)

settings.validate()

app = FastAPI(title=settings.APP_TITLE, version=settings.APP_VERSION)
dubbing_agent = DubbingAgent()



VOICE_CACHE_DIR = "./voice_cache"  
os.makedirs(VOICE_CACHE_DIR, exist_ok=True)  
LOCAL_OUTPUT_DIR = "./output"
os.makedirs(LOCAL_OUTPUT_DIR, exist_ok=True)

# ============ 데이터 모델 ============

class S3File(BaseModel):
    prefix: str
    key: str

class DubbingRequest(BaseModel):
    user_id: str
    project_id: str
    dubbed_candidate_index: int
    translated_candidate_index: int
    translated_text: str
    s3_vocal: List[S3File]
    s3_json: List[S3File]
    s3_textgrid: Optional[List[S3File]] = None
    use_textgrid: bool = False
    prosody_feedback: Optional[str] = None

# ============ 유틸 함수들 ============

def download_from_s3(bucket, prefix, key, local_path):
    """S3에서 파일 다운로드"""
    s3 = boto3.client("s3")
    try:
        s3.download_file(bucket, key, local_path)
        return True
    except Exception as e:
        error_detail = f"S3 다운로드 실패: Bucket={bucket}, Key={key}, Error={str(e)}"
        print(f"❌ {error_detail}")
        raise HTTPException(status_code=400, detail=error_detail)

def upload_to_s3(local_path, user_id, project_id, dubbed_candidate_index, translated_candidate_index,
                 bucket="onair-s3-storage-2025", s3_folder="dubbed"):
    """S3에 파일 업로드"""
    s3 = boto3.client("s3")
    file_name = f"{dubbed_candidate_index}_{translated_candidate_index}.wav"
    s3_key = f"{s3_folder}/{user_id}/{project_id}/{file_name}"
    s3.upload_file(local_path, bucket, s3_key)
    s3_url = f"https://{bucket}.s3.amazonaws.com/{s3_key}"
    return s3_url, s3_key

def save_to_local(local_path, dubbed_candidate_index, translated_candidate_index):
    """로컬에 파일 저장"""
    local_dir = os.path.join(LOCAL_OUTPUT_DIR)
    os.makedirs(local_dir, exist_ok=True)
    file_name = f"{dubbed_candidate_index}_{translated_candidate_index}.wav"
    local_output_path = os.path.join(local_dir, file_name)
    shutil.copy(local_path, local_output_path)
    return local_output_path

def map_korean_prosody_to_english_blocks(korean_segments, english_blocks, pauses):
    """원본 한국어의 pitch/energy를 영문 블록에 매핑"""
    block_prosody = []
    segment_idx = 0
    
    for block_idx, block in enumerate(english_blocks):
        block_prosody_list = []
        
        while segment_idx < len(korean_segments):
            segment = korean_segments[segment_idx]
            
            # pause 구간 확인
            in_pause = False
            for pause in pauses:
                if segment["end_time"] > pause["start_time"] and segment["start_time"] < pause["end_time"]:
                    in_pause = True
                    break
            
            if in_pause:
                segment_idx += 1
                break
            
            block_prosody_list.append({
                "pitch": segment.get("pitch", 100.0),
                "energy": segment.get("energy", 70.0),
            })
            segment_idx += 1
        
        # 블록의 평균 pitch/energy 계산
        if block_prosody_list:
            avg_pitch = sum(p["pitch"] for p in block_prosody_list) / len(block_prosody_list)
            avg_energy = sum(p["energy"] for p in block_prosody_list) / len(block_prosody_list)
        else:
            avg_pitch = 100.0
            avg_energy = 70.0
        
        block_prosody.append({
            "block_idx": block_idx,
            "block_text": block,
            "target_pitch": round(avg_pitch, 2),
            "target_energy": round(avg_energy, 2)
        })
    
    return block_prosody



def get_or_create_voice_id(user_id: str, project_id: str, wav_path: str, dubbing_agent) -> str:
    """ElevenLabs 기본 voice 사용 (제한 없음)"""
    
    VOICES = {
        "bella": "h7VBBov1xBD04P3905IR",      # 여성
        "adam": "h7VBBov1xBD04P3905IR",       # 남성
        "rachel": "h7VBBov1xBD04P3905IR",     # 여성
        "josh": "h7VBBov1xBD04P3905IR",       # 남성
        "charlotte": "h7VBBov1xBD04P3905IR",  # 여성
    }
    
    # user별로 일관된 voice 자동 할당
    voice_idx = hash(user_id) % len(VOICES)
    voice_key = list(VOICES.keys())[voice_idx]
    voice_id = VOICES[voice_key]
    
    
    return voice_id

# 일레븐랩스 voice cloning 할당량이 살아 있었다면 쓸 수 있었을 텐데 너무 아쉽다...
# def get_or_create_voice_id(user_id: str, project_id: str, wav_path: str, dubbing_agent) -> str: 
#     """Voice clone 생성 (폴백 제거)"""
    
#     cache_key = f"{user_id}_{project_id}"
#     cache_hash = hashlib.md5(cache_key.encode()).hexdigest()
#     cache_file = os.path.join(VOICE_CACHE_DIR, f"{cache_hash}.json")
    
#     if os.path.exists(cache_file):
#         try:
#             with open(cache_file, "r") as f:
#                 cache_data = json.load(f)
#                 voice_id = cache_data.get("voice_id")
#                 if voice_id:
#                     print(f"✅ 캐시된 Voice ID 재사용: {voice_id[:8]}...")
#                     return voice_id
#         except Exception as e:
#             print(f"⚠️ 캐시 읽기 실패: {e}")
    
#     print(f"\n🎤 새로운 Voice clone 생성 중...")
#     voice_name = f"clone_{user_id}_{project_id}"
    
#     # ★ 폴백 없이 직접 호출
#     voice_id = dubbing_agent.clone_voice(
#         voice_name,
#         [wav_path],
#         f"Voice for {user_id}"
#     )
#     print(f"✅ Voice clone 생성 완료: {voice_id[:8]}...")
    
#     cache_data = {
#         "user_id": user_id,
#         "project_id": project_id,
#         "voice_id": voice_id,
#         "created_at": str(datetime.datetime.now())
#     }
    
#     with open(cache_file, "w") as f:
#         json.dump(cache_data, f, indent=2)
    
#     return voice_id
# ============ 메인 엔드포인트 ============

@app.post("/ai/tts")
async def create_dubbing(request: DubbingRequest = Body(...)):
    """더빙 생성 메인 엔드포인트"""
    temp_dir = tempfile.mkdtemp()
    
    try:
        # ========== 1단계: 파일 다운로드 ==========
        if not request.s3_vocal or not request.s3_json:
            raise HTTPException(status_code=400, detail="s3_vocal과 s3_json은 필수입니다")
        
        # 음성 파일 다운로드
        vocal_file = request.s3_vocal[0]
        wav_path = os.path.join(temp_dir, "source.wav")
        download_from_s3("onair-s3-storage-2025", vocal_file.prefix, vocal_file.key, wav_path)
        print(f"✅ 음성 파일 다운로드: {wav_path}")
        
        # Prosody JSON 다운로드
        json_file = request.s3_json[0]
        prosody_path = os.path.join(temp_dir, "prosody.json")
        download_from_s3("onair-s3-storage-2025", json_file.prefix, json_file.key, prosody_path)
        print(f"✅ Prosody JSON 다운로드: {prosody_path}")
        
        with open(prosody_path, "r", encoding="utf-8") as f:
            prosody_data = json.load(f)
        
        # ========== 2단계: 블록 & Pause 계산 ==========
        pauses = prosody_data.get("pauses", [])
        num_blocks = len(pauses) + 1
        print(f"\n📋 Pause 정보: {len(pauses)}개")
        
        block_ranges = calculate_block_ranges_from_korean_indices(request.translated_text, prosody_data)
        english_blocks = split_text_with_korean_mapping(request.translated_text, block_ranges)
        
        if len(english_blocks) != num_blocks:
            raise Exception(f"블록 개수 불일치: {len(english_blocks)} != {num_blocks}")
        
        print(f"✅ 블록 분할 완료: {len(english_blocks)}개 블록")
        for idx, block in enumerate(english_blocks):
            print(f"  Block {idx}: '{block}'")
        
        # ========== 3단계: 음성 복제 ==========
        job_id = f"{request.user_id}_{request.project_id}_{request.dubbed_candidate_index}_{request.translated_candidate_index}"
        voice_name = f"clone_{job_id}"
        voice_id = get_or_create_voice_id(
            user_id=request.user_id,
            project_id=request.project_id,
            wav_path=wav_path,
            dubbing_agent=dubbing_agent
        )
        print(f"✅ 음성 복제 완료: {voice_id}")
        
        # ========== 4단계: 캐시 초기화 ★ ==========
        tts_cache = TTS_Cache(cache_dir="./tts_cache")
        print(f"\n🎯 TTS 캐싱 활성화 (voice_id: {voice_id[:8]}...)")

        # ★ 피드백 텍스트 먼저 정의
        prosody_feedback_text = request.prosody_feedback if request.prosody_feedback else ""

        # ========== 5단계: Duration & Pause 계산 ==========
        # ★ Pause 조정값 추출
        original_pauses_data = prosody_data.get("pauses", [])


        pause_adjustments = extract_pause_adjustments(prosody_feedback_text)
        if pause_adjustments:
            print(f"✅ Pause 조정값: {pause_adjustments}")

        block_durations, pauses_data, korean_pause_duration, total_korean_duration = \
            dubbing_agent.calculate_block_speaking_rate_duration(prosody_data, english_blocks)

        # ★ pause_ms_list 생성
        pause_ms_list = []
        for i, orig_pause in enumerate(original_pauses_data):  # ← 원본 사용!
            original_duration = orig_pause.get("duration", 0.5)
            pause_ms = int(original_duration * 1000)
            
            # 피드백 적용 (있으면)
            if pause_adjustments and 'target_ms' in pause_adjustments:
                pause_ms = pause_adjustments['target_ms']
            
            pause_ms_list.append(pause_ms)
            print(f"   Pause {i}: {int(original_duration*1000)}ms (원본) → {pause_ms}ms")

        adjusted_block_durations = block_durations.copy() if block_durations else []

        # ========== 6단계: Leading silence & Korean segments 초기화 ==========
        korean_segments = prosody_data.get("segments", [])
        pauses = prosody_data.get("pauses", [])

        # block_durations, pauses_data, korean_pause_duration, total_korean_duration = \
        #     dubbing_agent.calculate_block_speaking_rate_duration(prosody_data, english_blocks)

        # adjusted_block_durations = block_durations.copy() if block_durations else []

        # Leading silence 추출
        leading_silence_ms = 0
        if korean_segments:
            first_word_start = korean_segments[0].get("start_time", 0.0)
            leading_silence_ms = int(first_word_start * 1000)
            print(f"🔇 Leading silence: {leading_silence_ms}ms")

        # ========== 7단계: 블록별 Prosody 타겟 계산 ==========
        block_prosody_targets = []
        segment_idx = 0
        for block_idx, block in enumerate(english_blocks):
            prosody_info = map_korean_prosody_to_block(
                korean_segments,
                block,
                pauses,
                segment_idx
            )
            
            # ✅ None 체크 추가
            if prosody_info is None:
                prosody_info = {
                    "avg_pitch": 100.0,
                    "avg_energy": 70.0,
                    "next_segment_idx": segment_idx
                }
                print(f"⚠️ Block {block_idx}: prosody 계산 실패, 기본값 사용")
            
            block_prosody_targets.append(prosody_info)
            segment_idx = prosody_info.get("next_segment_idx", segment_idx)  # ← .get() 사용
            print(f"📊 Block {block_idx}: pitch={prosody_info['avg_pitch']}, energy={prosody_info['avg_energy']}")

        # ========== 8단계: 단어별 피드백 파싱 ========== (NEW!)
        word_level_adjustments = {}
        if prosody_feedback_text:
            # ★ 옵션 1: GMS GPT-5 사용 (강력)
            word_level_adjustments = extract_word_level_adjustments(
                prosody_feedback_text,
                english_blocks,
                gms_key=settings.GMS_KEY
            )
            
            if word_level_adjustments:
                print(f"✅ 단어별 조정: {len(word_level_adjustments)}개 단어")
            else:
                # ★ Perfect 추출
                perfect_match = re.search(
                    r"[Pp]erfect[^0-9]*?피치[^0-9]*?(\d+\.?\d*)", 
                    prosody_feedback_text,
                    re.IGNORECASE
                )
                energy_match = re.search(
                    r"목소리\s*크기[^0-9]*?(\d+\.?\d*)", 
                    prosody_feedback_text,
                    re.IGNORECASE
                )
                to_match = re.search(
                    r"['\"]?to['\"]?[^0-9]*?피치[^0-9]*?(\d+\.?\d*)", 
                    prosody_feedback_text,
                    re.IGNORECASE
                )
                
                word_level_adjustments = {}
                if perfect_match:
                    word_level_adjustments['perfect'] = {
                        'pitch': float(perfect_match.group(1))
                    }
                if energy_match:
                    if 'perfect' not in word_level_adjustments:
                        word_level_adjustments['perfect'] = {}
                    word_level_adjustments['perfect']['energy'] = float(energy_match.group(1))
                if to_match:
                    word_level_adjustments['to'] = {
                        'pitch': float(to_match.group(1))
                    }
                
                print(f"   정규식 결과: {word_level_adjustments}")

        # ========== 9단계: 오디오 세그먼트 생성 ==========
        segments = []

        if leading_silence_ms > 0:
            segments.append(silent_audio(leading_silence_ms))
            print(f"🔇 Leading silence 추가: {leading_silence_ms}ms")

        # ========== 10단계: 각 블록 생성 (개선됨) ==========
        for i, block in enumerate(english_blocks):
            try:
                # ✅ target_duration 안전하게 가져오기
                if i < len(adjusted_block_durations):
                    target_duration = adjusted_block_durations[i]
                else:
                    target_duration = 2.0
                
                if target_duration is None:
                    target_duration = 2.0
                
                print(f"\n📍 Block {i}: '{block}' ({target_duration:.3f}초)")
                
                # 1️⃣ TTS 생성 (캐싱)
                block_audio = tts_cache.get(voice_id, block)
                if block_audio is None:
                    print(f" 🎤 TTS 생성 중...")
                    block_audio = dubbing_agent.tts_block(
                        voice_id,
                        block,
                        file_prefix=os.path.join(temp_dir, f"block_{i}")
                    )
                    if block_audio is None:
                        raise Exception("TTS 생성 실패")
                    tts_cache.set(voice_id, block, block_audio)
                else:
                    print(f" ✅ 캐시 재사용")
                
                block_audio = remove_leading_trailing_silence(block_audio, silence_thresh=-45)
                print(f" ✓ TTS 완료: {len(block_audio)}ms")
                
                # 2️⃣ ★★★ 원본 한국어 prosody 매칭 (핵심!)
                if i < len(block_prosody_targets) and block_prosody_targets[i]:
                    target_pitch = block_prosody_targets[i].get("avg_pitch", 100.0)  # ✅ .get() 사용
                    target_energy = block_prosody_targets[i].get("avg_energy", 70.0)  # ✅ .get() 사용
                    
                    # ✅ None 체크
                    if target_pitch is None:
                        target_pitch = 100.0
                    if target_energy is None:
                        target_energy = 70.0
                    
                    print(f" 🎯 원본 prosody 적용: pitch={target_pitch}, energy={target_energy}")
                    
                    try:
                        block_audio = apply_block_prosody_matching(
                            block_audio,
                            target_pitch,
                            target_energy
                        )
                        if block_audio is None:
                            raise Exception("apply_block_prosody_matching 실패")
                    except Exception as e:
                        print(f" ⚠️ Prosody 매칭 실패: {e}, 계속 진행")
                
                # 3️⃣ ★ 단어별 조정 (있으면 추가로 적용)
                if word_level_adjustments:
                    print(f" 📝 단어별 조정 적용 중...")
                    try:
                        adjusted_audio = adjust_block_with_word_level_feedback(
                            block_audio,
                            block,
                            block_index=i,
                            word_adjustments=word_level_adjustments,
                            ffmpeg_path=settings.FFMPEG_PATH,
                            target_duration_ms=int(target_duration * 1000)
                        )
                        
                        if adjusted_audio is not None:
                            block_audio = adjusted_audio
                        else:
                            print(f" ⚠️ 단어별 조정 실패, 원본 사용")
                    except Exception as e:
                        print(f" ⚠️ 단어별 조정 오류: {e}, 원본 사용")
                
                # 4️⃣ Speaking rate 조정
                if block_audio is not None:
                    block_audio = remove_leading_trailing_silence(block_audio, silence_thresh=-45)
                    block_audio, tempo_info = adjust_speaking_rate_atempo(
                        block_audio,
                        target_duration,
                        settings.FFMPEG_PATH,
                        debug_prefix=f"block_{i}"
                    )
                    if block_audio is not None:
                        print(f" ✓ Tempo 조정: {tempo_info}")
                    else:
                        print(f" ⚠️ Tempo 조정 실패")
                        block_audio = silent_audio(int(target_duration * 1000))
                
                # 5️⃣ 정규화 및 추가
                if block_audio is not None:
                    block_audio = normalize(block_audio)
                    segments.append(block_audio)
                    print(f"✅ Block {i} 완료")
                else:
                    print(f"❌ Block {i}: block_audio가 None")
                    segments.append(silent_audio(int(target_duration * 1000)))
                
            except Exception as e:
                print(f"❌ Block {i} 실패: {e}")
                import traceback
                traceback.print_exc()
                
                default_duration = adjusted_block_durations[i] if i < len(adjusted_block_durations) else 2.0
                if default_duration is None:
                    default_duration = 2.0
                
                seg_audio = silent_audio(int(default_duration * 1000))
                if seg_audio is not None:
                    segments.append(seg_audio)
                else:
                    print(f"⚠️ Block {i}: silent_audio도 실패")
            
            # Pause 추가
            if i < len(pause_ms_list):
                pause_ms = pause_ms_list[i]
                if pause_ms is not None and pause_ms > 0:
                    segments.append(silent_audio(pause_ms))
                    print(f" ⏸️ Pause: {pause_ms}ms")

        # ========== 11단계: 최종 합성 ==========
        print(f"\n🎼 최종 오디오 합성...")
        
        if segments:
            result = segments[0]
            for seg in segments[1:]:
                if seg is not None:
                    result += seg
        else:
            result = silent_audio(1000)
        
        result = normalize(result)
        # result = result + silent_audio(200)
        
        # ★ 디버깅: 실제 pause 길이 확인
        print(f"\n🔍 최종 오디오 구성:") 
        print(f"   Leading silence: {leading_silence_ms}ms")
        for i, duration in enumerate(adjusted_block_durations):
            print(f"   Block {i}: {int(duration*1000)}ms")
            if i < len(pause_ms_list):
                print(f"   Pause {i}: {pause_ms_list[i]}ms")  # ← 370ms인가?
        print(f"   최종 길이: {len(result)}ms")

        total_pause = sum(pause_ms_list)
        print(f"   Pause 전체 합: {total_pause}ms")

        # ========== 12단계: 저장 & 업로드 ==========
        output_wav = os.path.join(temp_dir, f"dubbed_{job_id}.wav")
        result.export(output_wav, format="wav")
        print(f"✅ 오디오 저장 완료: {len(result)}ms")
        
        # 로컬 저장
        local_path = save_to_local(
            output_wav,
            dubbed_candidate_index=request.dubbed_candidate_index,
            translated_candidate_index=request.translated_candidate_index
        )
        print(f"✅ 로컬 저장 완료: {local_path}")
        
        # S3 업로드
        output_s3_url, s3_key = upload_to_s3(
            output_wav,
            user_id=request.user_id,
            project_id=request.project_id,
            dubbed_candidate_index=request.dubbed_candidate_index,
            translated_candidate_index=request.translated_candidate_index,
            bucket="onair-s3-storage-2025",
            s3_folder="dubbed"
        )
        print(f"✅ S3 업로드 완료: {s3_key}")
        
        # ========== 13단계: 응답 반환 ==========
        return {
            "user_id": request.user_id,
            "project_id": request.project_id,
            "dubbed_candidate_index": request.dubbed_candidate_index,
            "translated_candidate_index": request.translated_candidate_index,
            "file_type": "dubbed",
            "s3_key": s3_key,
            "download_url": output_s3_url,
            "total_duration_ms": len(result),
            "num_blocks": len(english_blocks),
            "cache_enabled": True
        }
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ 오류 발생: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"더빙 실패: {str(e)}")
    
    finally:
        shutil.rmtree(temp_dir, ignore_errors=True)
        print(f"🧹 임시 디렉토리 정리 완료")

@app.get("/health")
async def health_check():
    """헬스 체크"""
    return {
        "status": "healthy",
        "version": settings.APP_VERSION
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host=settings.HOST, port=settings.PORT)