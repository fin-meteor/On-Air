# import os
# import re
# import requests
# import time
# import boto3
# from pathlib import Path
# from pydub import AudioSegment
# from pydub.effects import normalize

# from app.core.config import settings
# from app.utils.text_utils import is_korean, count_syllables

# class DubbingAgent:
#     def __init__(self):
#         self.base_url = settings.BASE_URL
#         self.api_key = settings.API_KEY

#     @staticmethod
#     def generate_output_path(json_filename: str, base_dir: str = ".", bucket="onair-s3-storage-2025", folder="dubbed", prefix="vocals") -> tuple:
#         import re
#         category_name = os.path.splitext(json_filename)[0]
#         category_name = re.sub(r'[^\w\-]', '_', category_name).strip('_')
        
#         s3 = boto3.client("s3")
#         s3_prefix = f"{folder}/{prefix}_"
#         paginator = s3.get_paginator('list_objects_v2')
#         page_iterator = paginator.paginate(Bucket=bucket, Prefix=s3_prefix)

#         existing_numbers = set()
#         for page in page_iterator:
#             for obj in page.get('Contents', []):
#                 fname = obj['Key'].split('/')[-1]
#                 m = re.match(rf"{prefix}_(\d+)\.wav", fname)
#                 if m:
#                     try:
#                         existing_numbers.add(int(m.group(1)))
#                     except Exception:
#                         pass

#         counter = 1
#         while counter in existing_numbers:
#             counter += 1

#         # 로컬 폴더 경로 (prefix를 사용)
#         category_dir = os.path.join(base_dir, prefix)
#         Path(category_dir).mkdir(parents=True, exist_ok=True)
        
#         wav_filename = f"{prefix}_{counter:03d}.wav"
#         output_wav = os.path.join(category_dir, wav_filename)
#         job_id = f"{prefix}_{counter:03d}"

#         return output_wav, prefix, job_id
    
#     def clone_voice(self, name: str, wav_paths: list[str], description: str = "") -> str:
#         """음성 복제"""
#         url = f"{self.base_url}/v1/voices/add"
#         headers = {"xi-api-key": self.api_key}
#         files = []
#         for fp in wav_paths:
#             fname = os.path.basename(fp)
#             fobj = open(fp, "rb")
#             files.append(("files", (fname, fobj, "audio/wav")))
#         data = {"name": name, "description": description, "remove_background_noise": "false"}
#         try:
#             r = requests.post(url, headers=headers, files=files, data=data, timeout=120)
#             body = r.json() if r.headers.get("content-type", "").startswith("application/json") else {}
#             if r.status_code >= 400:
#                 r.raise_for_status()
#             voice_id = body.get("voice_id")
#             if not voice_id:
#                 raise RuntimeError(f"No voice_id in response")
#             return voice_id
#         finally:
#             for _, (_, fobj, _) in files: 
#                 fobj.close()
    
#     def tts_block(self, voice_id: str, text: str, file_prefix: str = None, retry: int = 2) -> AudioSegment:
#         """TTS 블록 생성"""
#         if is_korean(text):
#             raise ValueError(f"Korean text not supported: {text}")
        
#         url = f"{self.base_url}/v1/text-to-speech/{voice_id}"
#         headers = {"xi-api-key": self.api_key, "Content-Type": "application/json"}
#         payload = {
#             "text": text,
#             "model_id": "eleven_multilingual_v2",
#             "voice_settings": {"stability": 0.70, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": True},
#             "output_format": "pcm_44100",
#             "language_code": "en"
#         }
        
#         for attempt in range(retry + 1):
#             try:
#                 r = requests.post(url, headers=headers, json=payload, timeout=125)
#                 if r.status_code >= 400:
#                     r.raise_for_status()
                
#                 wav_path = f"{file_prefix}.wav" if file_prefix else "_tmp_block.wav"
#                 with open(wav_path, "wb") as f:
#                     f.write(r.content)
                
#                 try:
#                     audio = AudioSegment.from_file(wav_path, format="wav")
#                 except:
#                     audio = AudioSegment.from_file(wav_path, format="mp3")
#                     audio.export(wav_path, format="wav")
                
#                 os.remove(wav_path)
#                 return audio
                
#             except Exception as e:
#                 if attempt < retry:
#                     time.sleep(2)
#                     continue
#                 raise
    
#     def calculate_block_speaking_rate_duration(self, korean_prosody: dict, english_blocks: list) -> tuple:
#         """블록별 duration 계산"""
#         segments = korean_prosody.get("segments", [])
#         pauses = korean_prosody.get("pauses", [])
        
#         if segments:
#             start_time = segments[0].get("start_time", 0)
#             end_time = segments[-1].get("end_time", 0)
#             total_korean_duration = end_time - start_time
#         else:
#             total_korean_duration = 5.0
        
#         korean_pause_duration = sum(p.get("duration", 0) for p in pauses)
#         korean_speaking_duration = total_korean_duration - korean_pause_duration
        
#         syllable_counts = [count_syllables(block) for block in english_blocks]
#         total_syllables = sum(syllable_counts)
        
#         block_durations = []
#         for syl_count in syllable_counts:
#             block_duration = korean_speaking_duration * syl_count / total_syllables
#             block_durations.append(block_duration)
        
#         return block_durations, pauses, korean_pause_duration, total_korean_duration

import os
import re
import requests
import time
import boto3
import base64
from pathlib import Path
from pydub import AudioSegment
from pydub.effects import normalize
from app.core.config import settings
from app.utils.text_utils import is_korean, count_syllables

class DubbingAgent:
    def __init__(self):
        self.base_url = settings.BASE_URL
        self.api_key = settings.API_KEY

    @staticmethod
    def generate_output_path(json_filename: str, base_dir: str = ".", bucket="onair-s3-storage-2025", folder="dubbed", prefix="vocals") -> tuple:
        import re
        category_name = os.path.splitext(json_filename)[0]
        category_name = re.sub(r'[^\w\-]', '_', category_name).strip('_')
        s3 = boto3.client("s3")
        s3_prefix = f"{folder}/{prefix}_"
        paginator = s3.get_paginator('list_objects_v2')
        page_iterator = paginator.paginate(Bucket=bucket, Prefix=s3_prefix)
        existing_numbers = set()
        for page in page_iterator:
            for obj in page.get('Contents', []):
                fname = obj['Key'].split('/')[-1]
                m = re.match(rf"{prefix}_(\d+)\.wav", fname)
                if m:
                    try:
                        existing_numbers.add(int(m.group(1)))
                    except Exception:
                        pass
        counter = 1
        while counter in existing_numbers:
            counter += 1
        category_dir = os.path.join(base_dir, prefix)
        Path(category_dir).mkdir(parents=True, exist_ok=True)
        wav_filename = f"{prefix}_{counter:03d}.wav"
        output_wav = os.path.join(category_dir, wav_filename)
        job_id = f"{prefix}_{counter:03d}"
        return output_wav, prefix, job_id

    def clone_voice(self, name: str, wav_paths: list, description: str = "") -> str:
        """음성 복제"""
        url = f"{self.base_url}/v1/voices/add"
        headers = {"xi-api-key": self.api_key}
        files = []
        for fp in wav_paths:
            fname = os.path.basename(fp)
            fobj = open(fp, "rb")
            files.append(("files", (fname, fobj, "audio/wav")))
        data = {"name": name, "description": description, "remove_background_noise": "false"}
        try:
            r = requests.post(url, headers=headers, files=files, data=data, timeout=120)
            body = r.json() if r.headers.get("content-type", "").startswith("application/json") else {}
            if r.status_code >= 400:
                r.raise_for_status()
            voice_id = body.get("voice_id")
            if not voice_id:
                raise RuntimeError(f"No voice_id in response")
            return voice_id
        finally:
            for _, (_, fobj, _) in files:
                fobj.close()

    def tts_block(self, voice_id: str, text: str, file_prefix: str = None, retry: int = 2) -> AudioSegment:
        """TTS 블록 생성 (기존 메서드 - 유지)"""
        if is_korean(text):
            raise ValueError(f"Korean text not supported: {text}")
        url = f"{self.base_url}/v1/text-to-speech/{voice_id}"
        headers = {"xi-api-key": self.api_key, "Content-Type": "application/json"}
        payload = {
            "text": text,
            "model_id": "eleven_multilingual_v2",
            "voice_settings": {"stability": 0.70, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": True},
            "output_format": "pcm_44100",
            "language_code": "en"
        }
        for attempt in range(retry + 1):
            try:
                r = requests.post(url, headers=headers, json=payload, timeout=125)
                if r.status_code >= 400:
                    r.raise_for_status()
                wav_path = f"{file_prefix}.wav" if file_prefix else "_tmp_block.wav"
                with open(wav_path, "wb") as f:
                    f.write(r.content)
                try:
                    audio = AudioSegment.from_file(wav_path, format="wav")
                except:
                    audio = AudioSegment.from_file(wav_path, format="mp3")
                    audio.export(wav_path, format="wav")
                os.remove(wav_path)
                return audio
            except Exception as e:
                if attempt < retry:
                    time.sleep(2)
                    continue
                raise

    def tts_block_with_timestamps(self, voice_id: str, text: str, file_prefix: str = None, retry: int = 2) -> dict:
        """⭐ ElevenLabs with-timestamps API를 사용한 TTS + 타이밍 정보 동시 획득"""
        if is_korean(text):
            raise ValueError(f"Korean text not supported: {text}")
        
        url = f"{self.base_url}/v1/text-to-speech/{voice_id}/with-timestamps"
        
        headers = {
            "xi-api-key": self.api_key,
            "Content-Type": "application/json"
        }
        
        payload = {
            "text": text,
            "model_id": "eleven_multilingual_v2",
            "voice_settings": {
                "stability": 0.70,
                "similarity_boost": 0.75,
                "style": 0.0,
                "use_speaker_boost": True
            },
            "output_format": "mp3_44100_128"
        }
        
        for attempt in range(retry + 1):
            try:
                r = requests.post(url, headers=headers, json=payload, timeout=125)
                
                if r.status_code >= 400:
                    print(f"❌ API Error: {r.status_code} - {r.text}")
                    r.raise_for_status()
                
                response_data = r.json()
                
                audio_base64 = response_data.get('audio_base64')
                if not audio_base64:
                    raise ValueError("No audio_base64 in response")
                
                audio_bytes = base64.b64decode(audio_base64)
                
                wav_path = f"{file_prefix}.mp3" if file_prefix else "_tmp_block.mp3"
                with open(wav_path, "wb") as f:
                    f.write(audio_bytes)
                
                audio = AudioSegment.from_file(wav_path, format="mp3")
                
                wav_output = wav_path.replace('.mp3', '.wav')
                audio.export(wav_output, format="wav")
                audio = AudioSegment.from_file(wav_output, format="wav")
                
                try:
                    os.remove(wav_path)
                    os.remove(wav_output)
                except:
                    pass
                
                alignment = response_data.get('alignment', {})
                normalized_alignment = response_data.get('normalized_alignment', {})
                
                character_end_times = alignment.get('character_end_times_seconds', [])
                total_duration = character_end_times[-1] if character_end_times else 0.0
                
                print(f"✅ TTS with-timestamps 성공")
                print(f"  - Text: {text[:50]}...")
                print(f"  - Duration: {total_duration:.3f}초")
                print(f"  - Characters: {len(alignment.get('characters', []))}개")
                
                return {
                    'audio': audio,
                    'alignment': alignment,
                    'normalized_alignment': normalized_alignment,
                    'duration_seconds': total_duration
                }
                
            except Exception as e:
                print(f"⚠️ Attempt {attempt + 1} 실패: {str(e)}")
                if attempt < retry:
                    time.sleep(2)
                    continue
                raise

    def process_timing_data(self, alignment: dict) -> list:
        """alignment 데이터를 사용하기 쉬운 형태로 변환"""
        timing_list = []
        characters = alignment.get('characters', [])
        starts = alignment.get('character_start_times_seconds', [])
        ends = alignment.get('character_end_times_seconds', [])
        
        for i, char in enumerate(characters):
            if i < len(starts) and i < len(ends):
                timing_list.append({
                    'character': char,
                    'start_seconds': starts[i],
                    'end_seconds': ends[i],
                    'start_ms': int(starts[i] * 1000),
                    'end_ms': int(ends[i] * 1000),
                    'duration_ms': int((ends[i] - starts[i]) * 1000),
                    'index': i
                })
        
        return timing_list

    def calculate_block_speaking_rate_duration(self, korean_prosody: dict, english_blocks: list) -> tuple:
        """블록별 duration 계산"""
        segments = korean_prosody.get("segments", [])
        pauses = korean_prosody.get("pauses", [])
        if segments:
            start_time = segments[0].get("start_time", 0)
            end_time = segments[-1].get("end_time", 0)
            total_korean_duration = end_time - start_time
        else:
            total_korean_duration = 5.0
        korean_pause_duration = sum(p.get("duration", 0) for p in pauses)
        korean_speaking_duration = total_korean_duration - korean_pause_duration
        syllable_counts = [count_syllables(block) for block in english_blocks]
        total_syllables = sum(syllable_counts)
        block_durations = []
        for syl_count in syllable_counts:
            block_duration = korean_speaking_duration * syl_count / total_syllables
            block_durations.append(block_duration)
        return block_durations, pauses, korean_pause_duration, total_korean_duration
