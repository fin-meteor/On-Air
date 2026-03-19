# # import os
# # import tempfile
# # import subprocess
# # import librosa

# # from pydub import AudioSegment
# # import numpy as np


# # def silent_audio(ms: int, sr: int = 44100) -> AudioSegment:
# #     return AudioSegment.silent(duration=ms, frame_rate=sr)

# # def detect_leading_silence(sound: AudioSegment, silence_thresh: int = -40, chunk_size: int = 10) -> int:
# #     trim_ms = 0
# #     while trim_ms < len(sound):
# #         if sound[trim_ms:trim_ms+chunk_size].dBFS > silence_thresh:
# #             break
# #         trim_ms += chunk_size
# #     return trim_ms

# # def remove_leading_trailing_silence(audio: AudioSegment, silence_thresh: int = -40) -> AudioSegment:
# #     start_trim = detect_leading_silence(audio, silence_thresh)
# #     end_trim = detect_leading_silence(audio.reverse(), silence_thresh)
# #     return audio[start_trim:len(audio)-end_trim]

# # def adjust_speaking_rate_atempo(audio: AudioSegment, target_duration: float, ffmpeg_path: str, debug_prefix: str = None) -> tuple:
# #     if debug_prefix is None:
# #         debug_prefix = "audio"
    
# #     temp_dir = tempfile.gettempdir()
# #     raw_path = os.path.join(temp_dir, f"{debug_prefix}_raw.wav")
# #     output_path = os.path.join(temp_dir, f"{debug_prefix}_tempo.wav")
    
# #     audio.export(raw_path, format="wav")
# #     y, sr = librosa.load(raw_path, sr=None)
# #     cur_duration = librosa.get_duration(y=y, sr=sr)
    
# #     if cur_duration > 0:
# #         tempo_ratio = cur_duration / target_duration
# #         tempo_ratio = max(0.95, min(tempo_ratio, 1.05))
# #     else:
# #         tempo_ratio = 1.0
    
# #     if abs(tempo_ratio - 1.0) < 0.02:
# #         try:
# #             os.remove(raw_path)
# #         except:
# #             pass
# #         return audio, f"no adjustment needed"
    
# #     cmd = [ffmpeg_path, '-y', '-i', raw_path, '-af', f'atempo={tempo_ratio}', output_path]
    
# #     try:
# #         subprocess.run(cmd, check=True, capture_output=True)
# #         processed = AudioSegment.from_file(output_path, format="wav")
# #         try:
# #             os.remove(raw_path)
# #             os.remove(output_path)
# #         except:
# #             pass
# #         return processed, f"tempo={tempo_ratio:.3f}"
# #     except Exception as e:
# #         try:
# #             os.remove(raw_path)
# #         except:
# #             pass
# #         return audio, f"adjustment failed"

# # def adjust_energy(audio: AudioSegment, target_energy: float, reference_energy: float = 64.0) -> AudioSegment:
# #     """오디오 에너지(볼륨) 조정 (보수적)"""
# #     if reference_energy == 0:
# #         reference_energy = 64.0
    
# #     energy_ratio = target_energy / reference_energy
# #     energy_ratio = min(max(energy_ratio, 0.95), 1.05)  # ±5% 제한
    
# #     dBFS_change = 20 * np.log10(energy_ratio)
# #     dBFS_change = min(max(dBFS_change, -8), 8)  # -8 ~ 8 dB
    
# #     adjusted_audio = audio.apply_gain(dBFS_change)
# #     return adjusted_audio


# # def adjust_pitch_with_librosa(audio: AudioSegment, target_pitch: float, reference_pitch: float = 100.0) -> AudioSegment:
# #     """Librosa를 사용한 pitch 조정 (매우 보수적)"""
# #     try:
# #         import soundfile as sf
# #     except ImportError:
# #         return audio
    
# #     temp_dir = tempfile.gettempdir()
# #     input_path = os.path.join(temp_dir, "pitch_input.wav")
# #     output_path = os.path.join(temp_dir, "pitch_output.wav")
    
# #     audio.export(input_path, format="wav")
    
# #     try:
# #         y, sr = librosa.load(input_path, sr=None)
# #         pitch_ratio = target_pitch / reference_pitch
# #         pitch_ratio = min(max(pitch_ratio, 0.99), 1.01)  # ±1% 제한
        
# #         n_steps = 12 * np.log2(pitch_ratio)
# #         n_steps = min(max(n_steps, -1), 1)  # ±1 semitone만
        
# #         if abs(n_steps) > 0.1:
# #             y_shifted = librosa.effects.pitch_shift(y, sr=sr, n_steps=n_steps)
# #         else:
# #             y_shifted = y
        
# #         sf.write(output_path, y_shifted, sr)
# #         result_audio = AudioSegment.from_file(output_path, format="wav")
# #         return result_audio
    
# #     except Exception as e:
# #         print(f"Pitch error: {e}")
# #         return audio
    
# #     finally:
# #         try:
# #             os.remove(input_path)
# #             os.remove(output_path)
# #         except:
# #             pass


# # def adjust_audio_with_features(audio: AudioSegment, features: dict, ffmpeg_path: str) -> AudioSegment:
# #     """pitch, energy를 모두 고려한 오디오 조정"""
# #     if "energy" in features and features.get("energy"):
# #         try:
# #             audio = adjust_energy(audio, features["energy"], reference_energy=64.0)
# #         except:
# #             pass
    
# #     if "pitch" in features and features.get("pitch"):
# #         try:
# #             audio = adjust_pitch_with_librosa(audio, features["pitch"], reference_pitch=100.0)
# #         except:
# #             pass
    
# #     return audio





# import os
# import tempfile
# import subprocess
# import librosa
# import re

# from pydub import AudioSegment
# import numpy as np


# def silent_audio(ms: int, sr: int = 44100) -> AudioSegment:
#     return AudioSegment.silent(duration=ms, frame_rate=sr)

# def detect_leading_silence(sound: AudioSegment, silence_thresh: int = -40, chunk_size: int = 10) -> int:
#     trim_ms = 0
#     while trim_ms < len(sound):
#         if sound[trim_ms:trim_ms+chunk_size].dBFS > silence_thresh:
#             break
#         trim_ms += chunk_size
#     return trim_ms

# def remove_leading_trailing_silence(audio: AudioSegment, silence_thresh: int = -40) -> AudioSegment:
#     start_trim = detect_leading_silence(audio, silence_thresh)
#     end_trim = detect_leading_silence(audio.reverse(), silence_thresh)
#     return audio[start_trim:len(audio)-end_trim]

# def adjust_speaking_rate_atempo(audio: AudioSegment, target_duration: float, ffmpeg_path: str, debug_prefix: str = None) -> tuple:
#     if debug_prefix is None:
#         debug_prefix = "audio"
    
#     temp_dir = tempfile.gettempdir()
#     raw_path = os.path.join(temp_dir, f"{debug_prefix}_raw.wav")
#     output_path = os.path.join(temp_dir, f"{debug_prefix}_tempo.wav")
    
#     audio.export(raw_path, format="wav")
#     y, sr = librosa.load(raw_path, sr=None)
#     cur_duration = librosa.get_duration(y=y, sr=sr)
    
#     if cur_duration > 0:
#         tempo_ratio = cur_duration / target_duration
#         tempo_ratio = max(0.95, min(tempo_ratio, 1.05))
#     else:
#         tempo_ratio = 1.0
    
#     if abs(tempo_ratio - 1.0) < 0.02:
#         try:
#             os.remove(raw_path)
#         except:
#             pass
#         return audio, f"no adjustment needed"
    
#     cmd = [ffmpeg_path, '-y', '-i', raw_path, '-af', f'atempo={tempo_ratio}', output_path]
    
#     try:
#         subprocess.run(cmd, check=True, capture_output=True)
#         processed = AudioSegment.from_file(output_path, format="wav")
#         try:
#             os.remove(raw_path)
#             os.remove(output_path)
#         except:
#             pass
#         return processed, f"tempo={tempo_ratio:.3f}"
#     except Exception as e:
#         try:
#             os.remove(raw_path)
#         except:
#             pass
#         return audio, f"adjustment failed"

# def adjust_energy(audio: AudioSegment, target_energy: float, reference_energy: float = 64.0) -> AudioSegment:
#     """오디오 에너지(볼륨) 조정 (보수적)"""
#     if reference_energy == 0:
#         reference_energy = 64.0
    
#     energy_ratio = target_energy / reference_energy
#     energy_ratio = min(max(energy_ratio, 0.95), 1.05)  # ±5% 제한
    
#     dBFS_change = 20 * np.log10(energy_ratio)
#     dBFS_change = min(max(dBFS_change, -8), 8)  # -8 ~ 8 dB
    
#     adjusted_audio = audio.apply_gain(dBFS_change)
#     return adjusted_audio


# def adjust_pitch_with_librosa(audio: AudioSegment, target_pitch: float, reference_pitch: float = 100.0) -> AudioSegment:
#     """Librosa를 사용한 pitch 조정 (매우 보수적)"""
#     try:
#         import soundfile as sf
#     except ImportError:
#         return audio
    
#     temp_dir = tempfile.gettempdir()
#     input_path = os.path.join(temp_dir, "pitch_input.wav")
#     output_path = os.path.join(temp_dir, "pitch_output.wav")
    
#     audio.export(input_path, format="wav")
    
#     try:
#         y, sr = librosa.load(input_path, sr=None)
#         pitch_ratio = target_pitch / reference_pitch
#         pitch_ratio = min(max(pitch_ratio, 0.99), 1.01)  # ±1% 제한
        
#         n_steps = 12 * np.log2(pitch_ratio)
#         n_steps = min(max(n_steps, -1), 1)  # ±1 semitone만
        
#         if abs(n_steps) > 0.1:
#             y_shifted = librosa.effects.pitch_shift(y, sr=sr, n_steps=n_steps)
#         else:
#             y_shifted = y
        
#         sf.write(output_path, y_shifted, sr)
#         result_audio = AudioSegment.from_file(output_path, format="wav")
#         return result_audio
    
#     except Exception as e:
#         print(f"Pitch error: {e}")
#         return audio
    
#     finally:
#         try:
#             os.remove(input_path)
#             os.remove(output_path)
#         except:
#             pass


# def adjust_audio_with_features(audio: AudioSegment, features: dict, ffmpeg_path: str) -> AudioSegment:
#     """pitch, energy를 모두 고려한 오디오 조정"""
#     if "energy" in features and features.get("energy"):
#         try:
#             audio = adjust_energy(audio, features["energy"], reference_energy=64.0)
#         except:
#             pass
    
#     if "pitch" in features and features.get("pitch"):
#         try:
#             audio = adjust_pitch_with_librosa(audio, features["pitch"], reference_pitch=100.0)
#         except:
#             pass
    
#     return audio


# def extract_prosody_adjustments(prosody_feedback: str, segment_data: list) -> dict:
#     """
#     피드백 텍스트를 파싱해서 각 단어별 조정값 추출
    
#     입력: prosody_feedback = "Pitch를 전체적으로... 'Perfect' 구간에서는 피치를 129.6에..."
#     출력: {
#         "perfect": {"pitch": 129.6, "energy": 71.6},
#         "[PAUSE]": {"duration": 0.52},
#         "to": {"pitch": 87.5}
#     }
#     """
#     adjustments = {}
    
#     # 각 segment별 피드백 구간 분리 (예: 'Perfect' 구간:)
#     section_pattern = r"['\"]?([^'\"]+)['\"]?\s*구간[:\s]+(.*?)(?=['\"]|\-\s|$)"
#     sections = re.findall(section_pattern, prosody_feedback, re.IGNORECASE | re.DOTALL)
    
#     for word, feedback_text in sections:
#         word_clean = word.strip().lower()
#         word_adjustments = {}
        
#         # Pitch 추출
#         pitch_match = re.search(r'(?:Pitch|피치)[^0-9]*(\d+\.?\d*)', feedback_text, re.IGNORECASE)
#         if pitch_match:
#             word_adjustments['pitch'] = float(pitch_match.group(1))
        
#         # Energy 추출 (크기, 볼륨)
#         energy_match = re.search(r'(?:Energy|크기|볼륨)[^0-9]*(\d+\.?\d*)', feedback_text, re.IGNORECASE)
#         if energy_match:
#             word_adjustments['energy'] = float(energy_match.group(1))
        
#         # Duration 추출 (시간, 초)
#         duration_match = re.search(r'(?:시간|초|duration)[^0-9]*(\d+\.?\d*)', feedback_text, re.IGNORECASE)
#         if duration_match:
#             word_adjustments['duration'] = float(duration_match.group(1))
        
#         if word_adjustments:
#             adjustments[word_clean] = word_adjustments
    
#     return adjustments


# def match_segment_to_feedback(word: str, adjustments: dict) -> dict:
#     """
#     segment 단어와 피드백을 매칭해서 조정값 반환
#     """
#     word_lower = word.lower().strip()
    
#     # 정확한 매칭
#     if word_lower in adjustments:
#         return adjustments[word_lower]
    
#     # 부분 매칭 (예: "it's" vs "its")
#     for feedback_word, values in adjustments.items():
#         if feedback_word in word_lower or word_lower in feedback_word:
#             return values
    
#     return {}


import os
import tempfile
import subprocess
import librosa
import re
import json
import hashlib
import pickle
import shutil
from typing import Optional
from pydub import AudioSegment
import numpy as np

# ============ 기본 함수들 ============

def silent_audio(ms: int, sr: int = 44100) -> AudioSegment:
    """묵음 생성"""
    return AudioSegment.silent(duration=ms, frame_rate=sr)


def detect_leading_silence(sound: AudioSegment, silence_thresh: int = -40, chunk_size: int = 10) -> int:
    """선행 묵음 감지"""
    trim_ms = 0
    while trim_ms < len(sound):
        if sound[trim_ms:trim_ms+chunk_size].dBFS > silence_thresh:
            break
        trim_ms += chunk_size
    return trim_ms


def remove_leading_trailing_silence(audio: AudioSegment, silence_thresh: int = -40) -> AudioSegment:
    """선행/후행 묵음 제거"""
    start_trim = detect_leading_silence(audio, silence_thresh)
    # end_trim = detect_leading_silence(audio.reverse(), silence_thresh)
    #return audio[start_trim:len(audio)-end_trim]
    return audio[start_trim:]

def adjust_speaking_rate_atempo(audio: AudioSegment, target_duration: float, ffmpeg_path: str, debug_prefix: str = None) -> tuple:
    """Speaking rate 조정 (FFmpeg atempo 사용)"""
    if debug_prefix is None:
        debug_prefix = "audio"
    
    temp_dir = tempfile.gettempdir()
    raw_path = os.path.join(temp_dir, f"{debug_prefix}_raw.wav")
    output_path = os.path.join(temp_dir, f"{debug_prefix}_tempo.wav")
    
    audio.export(raw_path, format="wav")
    y, sr = librosa.load(raw_path, sr=None)
    cur_duration = librosa.get_duration(y=y, sr=sr)
    
    if cur_duration > 0:
        tempo_ratio = cur_duration / target_duration
        tempo_ratio = max(0.95, min(tempo_ratio, 1.05))
    else:
        tempo_ratio = 1.0
    
    if abs(tempo_ratio - 1.0) < 0.02:
        try:
            os.remove(raw_path)
        except:
            pass
        return audio, f"no adjustment needed"
    
    cmd = [ffmpeg_path, '-y', '-i', raw_path, '-af', f'atempo={tempo_ratio}', output_path]
    
    try:
        subprocess.run(cmd, check=True, capture_output=True)
        processed = AudioSegment.from_file(output_path, format="wav")
        try:
            os.remove(raw_path)
            os.remove(output_path)
        except:
            pass
        return processed, f"tempo={tempo_ratio:.3f}"
    except Exception as e:
        try:
            os.remove(raw_path)
        except:
            pass
        return audio, f"adjustment failed: {e}"


def adjust_energy(audio: AudioSegment, target_energy: float, reference_energy: float = 64.0) -> AudioSegment:
    """오디오 에너지(볼륨) 조정"""
    if reference_energy == 0:
        reference_energy = 64.0
    
    energy_ratio = target_energy / reference_energy
    energy_ratio = min(max(energy_ratio, 0.95), 1.05)
    
    dBFS_change = 20 * np.log10(energy_ratio)
    dBFS_change = min(max(dBFS_change, -8), 8)
    
    adjusted_audio = audio.apply_gain(dBFS_change)
    return adjusted_audio


def adjust_pitch_with_librosa(audio: AudioSegment, target_pitch: float, reference_pitch: float = 100.0) -> AudioSegment:
    """Librosa를 사용한 pitch 조정"""
    try:
        import soundfile as sf
    except ImportError:
        print("⚠️ soundfile 미설치, pitch 조정 스킵")
        return audio
    
    temp_dir = tempfile.gettempdir()
    input_path = os.path.join(temp_dir, "pitch_input.wav")
    output_path = os.path.join(temp_dir, "pitch_output.wav")
    
    audio.export(input_path, format="wav")
    
    try:
        y, sr = librosa.load(input_path, sr=None)
        
        pitch_ratio = target_pitch / reference_pitch
        pitch_ratio = min(max(pitch_ratio, 0.99), 1.01)
        
        n_steps = 12 * np.log2(pitch_ratio)
        n_steps = min(max(n_steps, -1), 1)
        
        if abs(n_steps) > 0.1:
            y_shifted = librosa.effects.pitch_shift(y, sr=sr, n_steps=n_steps)
        else:
            y_shifted = y
        
        sf.write(output_path, y_shifted, sr)
        result_audio = AudioSegment.from_file(output_path, format="wav")
        
        return result_audio
    
    except Exception as e:
        print(f"⚠️ Pitch 조정 실패: {e}")
        return audio
    
    finally:
        try:
            os.remove(input_path)
            os.remove(output_path)
        except:
            pass


# ============ 피드백 파싱 함수들 ============

def extract_prosody_adjustments(prosody_feedback: str, segment_data: list) -> dict:
    """피드백 텍스트를 파싱해서 각 단어별 조정값 추출"""
    adjustments = {}
    
    section_pattern = r"['\"]?([^'\"]+)['\"]?\s*구간[:\s]+(.*?)(?=['\"]|\-\s|$)"
    sections = re.findall(section_pattern, prosody_feedback, re.IGNORECASE | re.DOTALL)
    
    for word, feedback_text in sections:
        word_clean = word.strip().lower()
        word_adjustments = {}
        
        pitch_match = re.search(r'(?:Pitch|피치)[^0-9]*(\d+\.?\d*)', feedback_text, re.IGNORECASE)
        if pitch_match:
            word_adjustments['pitch'] = float(pitch_match.group(1))
        
        energy_match = re.search(r'(?:Energy|크기|볼륨|에너지)[^0-9]*(\d+\.?\d*)', feedback_text, re.IGNORECASE)
        if energy_match:
            word_adjustments['energy'] = float(energy_match.group(1))
        
        duration_match = re.search(r'(?:시간|초|duration)[^0-9]*(\d+\.?\d*)', feedback_text, re.IGNORECASE)
        if duration_match:
            word_adjustments['duration'] = float(duration_match.group(1))
        
        if word_adjustments:
            adjustments[word_clean] = word_adjustments
    
    return adjustments


def extract_pause_adjustments(prosody_feedback: str) -> dict:
    """
    피드백에서 pause 시간 조정값 추출
    
    예: "쉼 시간을 0.72초로", "[PAUSE] 구간에서는 0.72초"
    """
    
    pause_adjustments = {}
    
    # 패턴 1: "[PAUSE] 구간에서는 0.72초"
    pattern1 = r"\[PAUSE\]\s*[구간에서는:~\s-]*\s*([\d.]+)\s*초"
    match1 = re.search(pattern1, prosody_feedback, re.IGNORECASE)
    
    # 패턴 2: "쉼 시간을 0.72초로"
    pattern2 = r"쉼\s*[시간을]*\s*([\d.]+)\s*초"
    match2 = re.search(pattern2, prosody_feedback, re.IGNORECASE)
    
    # 패턴 3: "pause 시간을 0.72초"
    pattern3 = r"pause\s*[시간을]*\s*([\d.]+)\s*초"
    match3 = re.search(pattern3, prosody_feedback, re.IGNORECASE)
    
    match = match1 or match2 or match3
    
    if match:
        target_pause_sec = float(match.group(1))
        target_pause_ms = int(target_pause_sec * 1000)
        pause_adjustments['target_ms'] = target_pause_ms
        print(f"✅ Pause 조정값 추출: {target_pause_sec}초 → {target_pause_ms}ms")
    
    return pause_adjustments


def match_segment_to_feedback(word: str, adjustments: dict) -> dict:
    """segment 단어와 피드백을 매칭해서 조정값 반환"""
    word_lower = word.lower().strip()
    
    if word_lower in adjustments:
        return adjustments[word_lower]
    
    for feedback_word, values in adjustments.items():
        if feedback_word in word_lower or word_lower in feedback_word:
            return values
    
    return {}


# ============ GMS GPT-5 기반 피드백 파싱 ============

def extract_word_level_adjustments(prosody_feedback: str, english_blocks: list, gms_key: str = None) -> dict:
    """GMS의 GPT-5를 사용해 피드백에서 단어별 조정값 추출"""
    
    if gms_key is None:
        gms_key = os.environ.get("GMS_KEY")
    
    if not gms_key:
        print("⚠️ GMS_KEY 환경변수 없음")
        return {}
    
    try:
        from openai import OpenAI
    except ImportError:
        print("⚠️ openai 미설치")
        return {}
    
    client = OpenAI(
        api_key=gms_key,
        base_url="https://gms.ssafy.io/gmsapi/api.openai.com/v1"
    )
    
    all_words = []
    for block in english_blocks:
        words = block.lower().split()
        words = [w.strip('.,!?;:') for w in words]
        all_words.extend(words)
    
    print(f"\n📝 GMS GPT-5 기반 피드백 파싱")
    print(f" 전체 단어: {all_words}")
    
    prompt = f"""다음은 음성 더빙에 대한 피드백입니다. 각 단어별 조정값을 JSON 형식으로만 추출하세요.

피드백:

{prosody_feedback}

사용 가능한 단어: {', '.join(all_words)}

응답 예시:

{{"perfect": {{"pitch": 129.6, "energy": 71.6}}, "to": {{"pitch": 87.5}}}}

주의:
- 각 단어가 사용 가능한 단어 목록에 있는지 확인
- pitch, energy 값만 추출
- 언급되지 않은 단어는 제외
- 유효한 JSON만 응답 (다른 텍스트 없음)"""
    
    try:
        response = client.chat.completions.create(
            model="gpt-4.1-mini",
            messages=[
                {"role": "developer", "content": "JSON 형식으로만 응답하세요. 빈 응답 금지!"},
                {"role": "user", "content": prompt}
            ],
            max_completion_tokens=500,
        )
        
        response_text = response.choices[0].message.content.strip()
        
        # ★ 응답이 비어있으면 처리
        if not response_text:
            print(f" ⚠️ GPT 응답 비어있음")
            return {}
        
        print(f" 📌 GPT-5 응답: {response_text[:150]}")
        
        # ★ JSON 파싱 시도
        try:
            word_adjustments = json.loads(response_text)
        except json.JSONDecodeError:
            print(f" ⚠️ JSON 파싱 실패")
            # ★ 폴백: 정규식으로 수동 파싱
            word_adjustments = {}
            
            for word in all_words:
                pitch_match = re.search(rf"{word}.*?pitch[:\s]+(\d+\.?\d*)", response_text, re.IGNORECASE)
                energy_match = re.search(rf"{word}.*?energy[:\s]+(\d+\.?\d*)", response_text, re.IGNORECASE)
                
                if pitch_match or energy_match:
                    word_adjustments[word] = {}
                    if pitch_match:
                        word_adjustments[word]['pitch'] = float(pitch_match.group(1))
                    if energy_match:
                        word_adjustments[word]['energy'] = float(energy_match.group(1))
        
        print(f" ✅ 파싱 완료: {len(word_adjustments)}개 단어")
        
        for word, adjustments in word_adjustments.items():
            if 'pitch' in adjustments:
                print(f" ✓ '{word}' → pitch: {adjustments['pitch']}")
            if 'energy' in adjustments:
                print(f" ✓ '{word}' → energy: {adjustments['energy']}")
        
        return word_adjustments
        
    except Exception as e:
        print(f" ⚠️ GPT-5 API 호출 실패: {e}")
        return {}



# ============ 단어별 음성 조정 ============

def split_audio_by_words(audio: AudioSegment, word_count: int) -> list:
    """오디오를 단어 개수만큼 균등하게 분할"""
    word_audios = []
    word_duration = len(audio) // word_count
    
    for i in range(word_count):
        start_ms = i * word_duration
        if i == word_count - 1:
            end_ms = len(audio)
        else:
            end_ms = (i + 1) * word_duration
        
        word_audio = audio[start_ms:end_ms]
        word_audios.append(word_audio)
    
    return word_audios


# def adjust_pitch_word_level(word_audio: AudioSegment, target_pitch: float, 
#                             reference_pitch: float = 100.0, aggressive: bool = True) -> AudioSegment:
#     """
#     단어 단위 pitch 조정 (직접 값 사용)
    
#     Args:
#         word_audio: 음성
#         target_pitch: 목표 pitch (Hz 단위의 절대값)
#         reference_pitch: 원본 pitch 기준값 (무시됨, 호환성 유지)
#         aggressive: 강력한 조정 여부
#     """
    
#     try:
#         import soundfile as sf
#     except ImportError:
#         print("⚠️ soundfile 미설치")
#         return word_audio
    
#     temp_input = tempfile.mktemp(suffix=".wav")
#     temp_output = tempfile.mktemp(suffix=".wav")
    
#     try:
#         word_audio.export(temp_input, format="wav")
#         y, sr = librosa.load(temp_input, sr=None)
        
#         # ★ 핵심: 현재 pitch를 추정하고 목표까지의 거리 계산
#         # Librosa에서 현재 pitch 추정 (PYIN 알고리즘 사용)
#         f0, voiced_flag, voiced_probs = librosa.pyin(y, fmin=50, fmax=400, sr=sr)
        
#         # 유음 구간의 평균 pitch
#         voiced_f0 = f0[voiced_flag]
#         if len(voiced_f0) > 0:
#             current_pitch = np.nanmean(voiced_f0)
#         else:
#             current_pitch = 100.0  # 기본값
        
#         print(f"   [Pitch 분석] 현재: {current_pitch:.1f}Hz → 목표: {target_pitch:.1f}Hz")
        
#         if np.isnan(current_pitch) or current_pitch <= 0:
#             current_pitch = 100.0
        
#         # ★ 직접 계산: 몇 세미톤 조정할지
#         pitch_ratio = target_pitch / current_pitch
#         n_steps = 12 * np.log2(pitch_ratio)
        
#         if aggressive:
#             # 공격적 조정: 제한값을 크게
#             n_steps = np.clip(n_steps, -12, 12)
#         else:
#             # 보수적 조정: 제한값을 작게
#             n_steps = np.clip(n_steps, -6, 6)
        
#         print(f"   [Pitch 조정] ratio={pitch_ratio:.3f}, n_steps={n_steps:.2f}")
        
#         # ★ Pitch shift 적용
#         if abs(n_steps) > 0.1:
#             y_shifted = librosa.effects.pitch_shift(y, sr=sr, n_steps=n_steps)
#         else:
#             y_shifted = y
        
#         sf.write(temp_output, y_shifted, sr)
#         result = AudioSegment.from_file(temp_output, format="wav")
        
#         return result
        
#     except Exception as e:
#         print(f"⚠️ Pitch 조정 실패: {e}")
#         return word_audio
#     finally:
#         try:
#             os.remove(temp_input)
#             os.remove(temp_output)
#         except:
#             pass

def adjust_pitch_word_level(word_audio: AudioSegment,
                            target_pitch: float,
                            reference_pitch: float = 100.0,
                            aggressive: bool = True) -> AudioSegment:
    """
    단어 단위 pitch 조정
    
    Args:
        word_audio: 음성
        target_pitch: 목표 pitch (Hz)
        reference_pitch: 참고값 (미사용, 호환성)
        aggressive: 강력한 조정 여부
    
    Returns:
        조정된 AudioSegment
    """
    try:
        import soundfile as sf
    except ImportError:
        print("⚠️ soundfile 미설치")
        return word_audio
    
    temp_input = tempfile.mktemp(suffix=".wav")
    temp_output = tempfile.mktemp(suffix=".wav")
    
    try:
        word_audio.export(temp_input, format="wav")
        y, sr = librosa.load(temp_input, sr=None)
        
        # 현재 pitch 추정
        f0, voiced_flag, _ = librosa.pyin(y, fmin=50, fmax=400, sr=sr)
        voiced_f0 = f0[voiced_flag]
        
        if len(voiced_f0) > 0:
            current_pitch = np.nanmean(voiced_f0)
        else:
            current_pitch = 100.0
        
        print(f"    [Pitch] 현재={current_pitch:.1f}Hz → 목표={target_pitch:.1f}Hz")
        
        # Pitch shift 계산
        pitch_ratio = target_pitch / max(current_pitch, 20.0)
        n_steps = 12 * np.log2(pitch_ratio)
        
        # 제한값
        if aggressive:
            n_steps = np.clip(n_steps, -3, 3)  # ±3 semitone
        else:
            n_steps = np.clip(n_steps, -1, 1)  # ±1 semitone
        
        print(f"    [Shift] ratio={pitch_ratio:.3f}, steps={n_steps:.2f}")
        
        if abs(n_steps) > 0.05:
            y_shifted = librosa.effects.pitch_shift(y, sr=sr, n_steps=n_steps)
        else:
            y_shifted = y
        
        sf.write(temp_output, y_shifted, sr)
        return AudioSegment.from_file(temp_output, format="wav")
        
    except Exception as e:
        print(f"⚠️ Pitch 조정 실패: {e}")
        return word_audio
    
    finally:
        try:
            os.remove(temp_input)
            os.remove(temp_output)
        except:
            pass


def adjust_energy_word_level(word_audio: AudioSegment,
                              target_energy: float,
                              reference_energy: float = 70.0,
                              aggressive: bool = True) -> AudioSegment:
    """
    단어 단위 energy 조정
    
    Args:
        word_audio: 음성
        target_energy: 목표 에너지 (0-100)
        reference_energy: 참고값 (70.0)
        aggressive: 강력한 조정 여부
    
    Returns:
        조정된 AudioSegment
    """
    
    # Energy는 단순 게인 조정이므로 복잡한 처리 불필요
    energy_ratio = target_energy / max(reference_energy, 1.0)
    
    # 제한값 설정
    if aggressive:
        energy_ratio = np.clip(energy_ratio, 0.8, 1.2)  # ±20%
    else:
        energy_ratio = np.clip(energy_ratio, 0.9, 1.1)  # ±10%
    
    # dB 변환
    dBFS_change = 20 * np.log10(energy_ratio)
    dBFS_change = np.clip(dBFS_change, -12, 12)  # -12 ~ 12 dB
    
    print(f"    [Energy] 현재=기준 → 목표={target_energy:.1f}")
    print(f"    [Gain] ratio={energy_ratio:.3f}, dB={dBFS_change:.2f}dB")
    
    # 게인 적용
    try:
        adjusted_audio = word_audio.apply_gain(dBFS_change)
        return adjusted_audio
    except Exception as e:
        print(f"⚠️ Energy 조정 실패: {e}")
        return word_audio


def adjust_block_with_word_level_feedback(
    block_audio: AudioSegment,
    block_text: str,
    block_index: int = 0,
    word_adjustments: dict = None,
    ffmpeg_path: str = None,
    target_duration_ms: int = None
) -> AudioSegment:
    """
    블록 내 단어별 피드백 적용
    
    Args:
        block_audio: 블록 오디오
        block_text: 블록 텍스트
        block_index: 블록 인덱스
        word_adjustments: 단어별 조정값 dict
        ffmpeg_path: FFmpeg 경로
        target_duration_ms: 목표 duration (ms)
    
    Returns:
        조정된 AudioSegment (None이 아님을 보장)
    """
    
    # ✅ None 체크 및 기본값 설정
    if word_adjustments is None:
        word_adjustments = {}
    if target_duration_ms is None:
        target_duration_ms = len(block_audio)
    
    try:
        words = block_text.lower().split()
        if not words or len(block_audio) == 0:
            return block_audio
        
        # 단어별 오디오 분할
        word_audios = split_audio_by_words(block_audio, len(words))
        
        adjusted_words = []
        for word_idx, (word, word_audio) in enumerate(zip(words, word_audios)):
            word_clean = word.strip('.,!?;:')
            
            if word_clean in word_adjustments:
                adjustments = word_adjustments[word_clean]
                
                # Pitch 조정
                if 'pitch' in adjustments and adjustments['pitch'] is not None:
                    try:
                        word_audio = adjust_pitch_word_level(
                            word_audio,
                            adjustments['pitch'],
                            reference_pitch=100.0
                        )
                    except Exception as e:
                        print(f" ⚠️ '{word}' pitch 조정 실패: {e}")
                
                # Energy 조정
                if 'energy' in adjustments and adjustments['energy'] is not None:
                    try:
                        word_audio = adjust_energy(
                            word_audio,
                            adjustments['energy'],
                            reference_energy=70.0
                        )
                    except Exception as e:
                        print(f" ⚠️ '{word}' energy 조정 실패: {e}")
            
            # ✅ None 체크
            if word_audio is not None:
                adjusted_words.append(word_audio)
            else:
                adjusted_words.append(AudioSegment.silent(duration=100))
        
        # 조정된 단어들 합치기
        if adjusted_words:
            result = adjusted_words[0]
            for w in adjusted_words[1:]:
                if w is not None:
                    result += w
            
            return result if result is not None else block_audio
        else:
            return block_audio
    
    except Exception as e:
        print(f" ⚠️ 단어별 조정 전체 실패: {e}")
        return block_audio if block_audio is not None else AudioSegment.silent(duration=1000)


def calculate_block_timing_ranges(full_text: str, english_blocks: list, 
                                   chars_timing: list) -> list:
    """문자 타이밍 정보로부터 각 블록의 시간 범위 계산"""
    
    if not chars_timing:
        print("⚠️ 문자 타이밍 정보 없음, 균등 분할 사용")
        ranges = []
        total_chars = len(full_text)
        total_ms = 3000  # 기본값
        approx_per_char = total_ms / max(total_chars, 1)
        
        char_pos = 0
        for block_text in english_blocks:
            block_len = len(block_text)
            start_ms = int(char_pos * approx_per_char)
            end_ms = int((char_pos + block_len) * approx_per_char)
            ranges.append((start_ms, end_ms))
            char_pos += block_len + 1
        
        return ranges
    
    # ✅ 정확한 문자 타이밍 사용
    ranges = []
    char_idx = 0
    
    for block_idx, block_text in enumerate(english_blocks):
        block_len = len(block_text)
        
        start_idx = char_idx
        start_ms = chars_timing[start_idx]["character_start_ms"] \
            if start_idx < len(chars_timing) else 0
        
        end_idx = min(char_idx + block_len - 1, len(chars_timing) - 1)
        end_ms = chars_timing[end_idx]["character_end_ms"] \
            if end_idx < len(chars_timing) else (chars_timing[-1]["character_end_ms"] if chars_timing else 0)
        
        ranges.append((start_ms, end_ms))
        
        print(f"   Block {block_idx} 타이밍: {start_ms}ms ~ {end_ms}ms ({end_ms - start_ms}ms)")
        
        char_idx += block_len + 1
    
    return ranges

def map_korean_prosody_to_block(korean_segments: list, english_block: str, pauses: list, start_segment_idx: int = 0) -> dict:
    """
    원본 한국어 segments에서 현재 블록에 해당하는 prosody 정보를 추출
    
    Args:
        korean_segments: 원본 segment 리스트
        english_block: 현재 영문 블록 텍스트
        pauses: pause 리스트
        start_segment_idx: 검색을 시작할 segment 인덱스
    
    Returns:
        {'avg_pitch': float, 'avg_energy': float, 'next_segment_idx': int}
    """
    
    pitch_list = []
    energy_list = []
    current_seg_idx = start_segment_idx
    
    # pause 구간 시간 범위 계산
    pause_times = set()
    for pause in pauses:
        pause_start = pause.get("start_time", 0)
        pause_end = pause.get("end_time", 0)
        pause_times.add((pause_start, pause_end))
    
    # 현재 블록에 해당하는 segment 찾기
    while current_seg_idx < len(korean_segments):
        seg = korean_segments[current_seg_idx]
        seg_end_time = seg.get("end_time", 0)
        
        # pause 구간인지 확인
        in_pause = False
        for pause_start, pause_end in pause_times:
            if seg_end_time > pause_start and seg.get("start_time", 0) < pause_end:
                in_pause = True
                break
        
        if in_pause:
            # pause 구간이면 다음 segment로
            current_seg_idx += 1
            break
        
        pitch = seg.get("pitch")
        energy = seg.get("energy")
        
        # ✅ None 체크 추가
        if pitch is not None:
            pitch_list.append(float(pitch))
        if energy is not None:
            energy_list.append(float(energy))
        
        current_seg_idx += 1
    
    # 평균값 계산
    avg_pitch = sum(pitch_list) / len(pitch_list) if pitch_list else 100.0
    avg_energy = sum(energy_list) / len(energy_list) if energy_list else 70.0
    
    return {
        "avg_pitch": round(avg_pitch, 2),
        "avg_energy": round(avg_energy, 2),
        "next_segment_idx": current_seg_idx
    }


def apply_block_prosody_matching(audio: AudioSegment, target_pitch: float, target_energy: float) -> AudioSegment:
    """
    블록 단위 prosody 매칭
    
    Args:
        audio: 원본 오디오
        target_pitch: 목표 pitch (Hz)
        target_energy: 목표 에너지 (0-128)
    
    Returns:
        조정된 AudioSegment
    """
    
    # ✅ None 체크
    if target_pitch is None:
        target_pitch = 100.0
    if target_energy is None:
        target_energy = 70.0
    
    # 에너지 조정
    adjusted_audio = adjust_energy(audio, target_energy, reference_energy=70.0)
    
    # Pitch 조정
    adjusted_audio = adjust_pitch_with_librosa(adjusted_audio, target_pitch, reference_pitch=100.0)
    
    return adjusted_audio


# ============ TTS 캐싱 클래스 ============

class TTS_Cache:
    """TTS 결과 캐싱 - 같은 text + voice_id면 재사용
    
    사용법:
        cache = TTS_Cache(cache_dir="./tts_cache")
        
        # 캐시에서 로드 시도
        audio = cache.get(voice_id, text)
        
        if audio is None:
            # 없으면 생성
            audio = tts_api_call(voice_id, text)
            # 저장
            cache.set(voice_id, text, audio)
    """
    
    def __init__(self, cache_dir: str = "./tts_cache"):
        """
        Args:
            cache_dir: 캐시 디렉토리 경로
        """
        self.cache_dir = cache_dir
        os.makedirs(cache_dir, exist_ok=True)
        print(f"✅ TTS 캐시 초기화: {cache_dir}")
    
    def get_cache_key(self, voice_id: str, text: str) -> str:
        """
        voice_id + text의 해시로 캐시 키 생성
        
        Args:
            voice_id: 음성 ID
            text: 텍스트
            
        Returns:
            MD5 해시값
        """
        key_str = f"{voice_id}_{text}"
        cache_key = hashlib.md5(key_str.encode()).hexdigest()
        return cache_key
    
    def get(self, voice_id: str, text: str) -> Optional[AudioSegment]:
        """
        캐시에서 오디오 로드
        
        Args:
            voice_id: 음성 ID
            text: 텍스트
            
        Returns:
            AudioSegment 또는 None (캐시 미스)
        """
        cache_key = self.get_cache_key(voice_id, text)
        cache_path = os.path.join(self.cache_dir, f"{cache_key}.pkl")
        
        if os.path.exists(cache_path):
            try:
                with open(cache_path, "rb") as f:
                    audio = pickle.load(f)
                    print(f"✅ 캐시 히트: '{text[:30]}...' (key={cache_key[:8]}...)")
                    return audio
            except Exception as e:
                print(f"⚠️ 캐시 로드 실패: {e}")
                return None
        
        return None
    
    def set(self, voice_id: str, text: str, audio: AudioSegment) -> None:
        """
        캐시에 오디오 저장
        
        Args:
            voice_id: 음성 ID
            text: 텍스트
            audio: AudioSegment 객체
        """
        cache_key = self.get_cache_key(voice_id, text)
        cache_path = os.path.join(self.cache_dir, f"{cache_key}.pkl")
        
        try:
            with open(cache_path, "wb") as f:
                pickle.dump(audio, f)
            print(f"💾 캐시 저장: '{text[:30]}...' (key={cache_key[:8]}...)")
        except Exception as e:
            print(f"⚠️ 캐시 저장 실패: {e}")
    
    def clear(self) -> None:
        """전체 캐시 삭제"""
        try:
            shutil.rmtree(self.cache_dir)
            os.makedirs(self.cache_dir, exist_ok=True)
            print(f"🧹 캐시 전체 삭제 완료")
        except Exception as e:
            print(f"⚠️ 캐시 삭제 실패: {e}")
    
    def get_stats(self) -> dict:
        """캐시 통계 반환"""
        if not os.path.exists(self.cache_dir):
            return {"cache_dir": self.cache_dir, "files": 0, "size_mb": 0}
        
        pkl_files = [f for f in os.listdir(self.cache_dir) if f.endswith('.pkl')]
        total_size = sum(
            os.path.getsize(os.path.join(self.cache_dir, f)) 
            for f in pkl_files
        ) / (1024 * 1024)  # MB로 변환
        
        return {
            "cache_dir": self.cache_dir,
            "files": len(pkl_files),
            "size_mb": round(total_size, 2)
        }
