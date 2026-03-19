import os
import subprocess

import parselmouth
import textgrid
from jamo import h2j, j2hcj
from parselmouth.praat import call


def detect_language(text: str) -> str:
    """텍스트에서 한글/영어 감지"""
    text = text.strip()
    
    korean_count = sum(1 for c in text if '\uac00' <= c <= '\ud7af')
    english_count = sum(1 for c in text if c.isalpha() and ord(c) < 128)
    
    total = korean_count + english_count
    if total == 0:
        return "english"
    
    return "korean" if korean_count > english_count else "english"


def count_syllables(word: str) -> int:
    """단어의 음절 수 계산"""
    try:
        decomposed = h2j(word)
        recomposed = j2hcj(decomposed)
        return len(recomposed)
    except Exception:
        return len(word)


def ensure_dir(path: str) -> None:
    """디렉토리 생성 (존재하면 패스)"""
    os.makedirs(path, exist_ok=True)


def unique_path(base_dir: str, stem: str, ext: str) -> str:
    """중복되지 않는 파일 경로 생성"""
    p = os.path.join(base_dir, f"{stem}{ext}")
    if not os.path.exists(p):
        return p
    i = 1
    while True:
        cand = os.path.join(base_dir, f"{stem}({i}){ext}")
        if not os.path.exists(cand):
            return cand
        i += 1


def run_mfa_align(
    corpus_dir: str,
    output_dir: str,
    dictionary: str,
    acoustic_model: str
) -> None:
    """MFA 정렬 실행"""
    os.makedirs(output_dir, exist_ok=True)
    cmd = [
        "mfa", "align",
        corpus_dir, dictionary, acoustic_model, output_dir,
        "--clean"
    ]
    result = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if result.returncode != 0:
        raise RuntimeError(f"MFA align failed: {result.stderr.decode('utf-8', errors='ignore')}")


def extract_prosody_json(
    wav_path: str,
    textgrid_path: str,
    pitch_floor: float,
    pitch_ceiling: float
) -> dict:
    """음성 파일에서 Prosody 정보 추출"""
    sound = parselmouth.Sound(wav_path)
    tg = textgrid.TextGrid.fromFile(textgrid_path)
    word_tier = tg.getFirst('words')
    
    if word_tier is None:
        raise ValueError("TextGrid에 'words' tier가 없습니다.")

    result_json = {
        "duration": round(sound.get_total_duration(), 4),
        "segments": [],
        "pauses": [],
        "speaking_rate_syllables": []
    }

    pitch = sound.to_pitch(pitch_floor=pitch_floor, pitch_ceiling=pitch_ceiling)
    intensity = sound.to_intensity()

    valid_intervals = [iv for iv in word_tier if iv.mark and iv.mark.strip()]

    for i, interval in enumerate(valid_intervals):
        word = interval.mark
        start = float(interval.minTime)
        end = float(interval.maxTime)
        word_duration = end - start
        word_syllables = count_syllables(word)
        word_speaking_rate = (word_syllables / word_duration) if word_duration > 0 else 0.0

        mean_f0 = call(pitch, "Get mean", start, end, "hertz")
        mean_intensity = call(intensity, "Get mean", start, end, "energy")

        result_json["segments"].append({
            "word_index": int(i),
            "word": word,
            "start_time": round(start, 4),
            "end_time": round(end, 4),
            "pitch": round(mean_f0, 2) if mean_f0 and mean_f0 > 0 else None,
            "energy": round(mean_intensity, 2) if mean_intensity else None,
            "speaking_rate": round(word_speaking_rate, 2),
        })

        if i < len(valid_intervals) - 1:
            pause_start = end
            pause_end = float(valid_intervals[i+1].minTime)
            pause_duration = pause_end - pause_start
            if pause_duration >= 0.30:
                result_json["pauses"].append({
                    "pause_index": len(result_json["pauses"]),  # 추가된 줄
                    "start_time": round(pause_start, 4),
                    "end_time": round(pause_end, 4),
                    "duration": round(pause_duration, 4)
                })

    if valid_intervals:
        total_syllables = sum(count_syllables(iv.mark) for iv in valid_intervals)
        utter_start = float(valid_intervals[0].minTime)
        utter_end = float(valid_intervals[-1].maxTime)
        utter_duration = max(utter_end - utter_start, 1e-9)
        overall_rate_active = total_syllables / utter_duration
        result_json["speaking_rate_syllables"] = [{
            "total_syllables": total_syllables,
            "utterance_start": round(utter_start, 4),
            "utterance_end": round(utter_end, 4),
            "utterance_duration": round(utter_duration, 4),
            "overall_speaking_rate": round(overall_rate_active, 2)
        }]
    else:
        result_json["speaking_rate_syllables"] = []

    return result_json