import numpy as np
from fastdtw import fastdtw
from scipy.spatial.distance import euclidean
import json

class InvalidProsodyDataError(ValueError):
    """Prosody 데이터가 유효하지 않을 때 발생하는 커스텀 예외 클래스"""
    pass

class ProsodySimilarityEvaluator:
    """
    JSON 형식의 Prosody 데이터를 기반으로 두 음성의 유사도를 평가하는 클래스.
    - 주요 기능: 종합 점수 계산 및 상세 피드백 생성
    """

    def __init__(self):
        """평가 항목별 가중치를 초기화합니다."""
        self.weights = {"pause": 0.3, "rate": 0.3, "pitch": 0.2, "energy": 0.2}

    def _validate_prosody_data(self, data, filename="입력"):
        """입력된 Prosody 데이터의 구조와 필수 키 존재 여부를 검사합니다."""
        if not isinstance(data, dict):
            raise InvalidProsodyDataError(f"'{filename}' 파일의 데이터가 JSON 객체(dict) 형식이 아닙니다.")
        if "segments" not in data:
            raise InvalidProsodyDataError(f"'{filename}' 파일에 필수 키인 'segments'가 없습니다.")
        segments = data["segments"]
        if not isinstance(segments, list) or not segments:
            raise InvalidProsodyDataError(f"'{filename}' 파일의 'segments'가 비어있거나 리스트가 아닙니다.")
        first_segment = segments[0]
        if not isinstance(first_segment, dict):
            raise InvalidProsodyDataError(f"'{filename}' 파일 'segments'의 요소가 객체(dict) 형식이 아닙니다.")
        required_keys = ["word", "start_time", "end_time", "pitch", "energy", "speaking_rate"]
        if not all(key in first_segment for key in required_keys):
            missing_keys = [key for key in required_keys if key not in first_segment]
            raise InvalidProsodyDataError(f"'{filename}' 파일 'segments'의 데이터 구조가 올바르지 않습니다. (누락된 키: {missing_keys})")

    def normalize(self, x):
        """NumPy 배열 데이터를 0과 1 사이로 정규화합니다."""
        x = np.array(x, dtype=np.float32)
        if len(x) == 0: return np.array([0.0])
        x = np.nan_to_num(x); min_x, max_x = np.min(x), np.max(x)
        if max_x - min_x > 0: return (x - min_x) / (max_x - min_x)
        return np.zeros_like(x)

    def evaluate_pause_similarity(self, ref_pauses, dub_pauses):
        """Pause 구간의 '길이 패턴' 유사도를 DTW 알고리즘으로 평가합니다."""
        if not ref_pauses and not dub_pauses: return 1.0
        if not ref_pauses or not dub_pauses: return 0.0
        ref_durations = np.array([p["duration"] for p in ref_pauses]).reshape(-1, 1)
        dub_durations = np.array([p["duration"] for p in dub_pauses]).reshape(-1, 1)
        dtw_dist, _ = fastdtw(ref_durations, dub_durations, dist=euclidean)
        return 1 / (1 + dtw_dist)

    def evaluate_speaking_rate_similarity_dtw(self, ref_segments, dub_segments):
        """각 단어(세그먼트)의 말하기 속도 시퀀스를 DTW로 비교하여 리듬 유사도를 평가합니다."""
        ref_rates = [s["speaking_rate"] for s in ref_segments if "speaking_rate" in s]
        dub_rates = [s["speaking_rate"] for s in dub_segments if "speaking_rate" in s]
        if not ref_rates and not dub_rates: return 1.0
        if not ref_rates or not dub_rates: return 0.0
        ref_norm, dub_norm = self.normalize(ref_rates).reshape(-1, 1), self.normalize(dub_rates).reshape(-1, 1)
        dtw_dist, _ = fastdtw(ref_norm, dub_norm, dist=euclidean)
        return 1 / (1 + dtw_dist)

    def evaluate_avg_pitch_energy_similarity(self, ref_segments, dub_segments):
        """Pitch와 Energy 각각의 '평균값'을 비교하여 전반적인 톤과 세기의 유사도를 평가합니다."""
        ref_pitch, dub_pitch = [s["pitch"] for s in ref_segments if "pitch" in s], [s["pitch"] for s in dub_segments if "pitch" in s]
        ref_energy, dub_energy = [s["energy"] for s in ref_segments if "energy" in s], [s["energy"] for s in dub_segments if "energy" in s]
        pitch_sim, energy_sim = 0.0, 0.0
        if ref_pitch and dub_pitch:
            ref_avg, dub_avg = np.mean(ref_pitch), np.mean(dub_pitch)
            if ref_avg > 0 and dub_avg > 0: pitch_sim = min(ref_avg, dub_avg) / max(ref_avg, dub_avg)
        if ref_energy and dub_energy:
            ref_avg, dub_avg = np.mean(ref_energy), np.mean(dub_energy)
            if ref_avg > 0 and dub_avg > 0: energy_sim = min(ref_avg, dub_avg) / max(ref_avg, dub_avg)
        return {"pitch_similarity": float(pitch_sim), "energy_similarity": float(energy_sim)}

    def generate_detailed_feedback(self, ref_json, dub_json, rate_threshold=0.15, tone_threshold=0.1, pause_threshold=0.2):
        """전체적인(OVERALL) 피드백과 개별 Pause 피드백을 생성합니다."""
        feedback_points = []
        overall_feedback = {}

        # --- 1. 글로벌 피드백 생성 ---
        ref_srs, dub_srs = ref_json.get("speaking_rate_syllables", []), dub_json.get("speaking_rate_syllables", [])
        if ref_srs and dub_srs and "overall_speaking_rate" in ref_srs[0] and "overall_speaking_rate" in dub_srs[0]:
            ref_avg_rate, dub_avg_rate = ref_srs[0]["overall_speaking_rate"], dub_srs[0]["overall_speaking_rate"]
            if ref_avg_rate > 0:
                rate_ratio = dub_avg_rate / ref_avg_rate
                if abs(1 - rate_ratio) > rate_threshold:
                    overall_feedback["rate_suggestion"] = f"전체적으로 말이 원본보다 약 {abs(1 - rate_ratio)*100:.0f}% 정도 {'빠릅니다. 조금 더 여유를 갖고 말해보세요.' if rate_ratio > 1 else '느립니다. 조금 더 속도감 있게 말해보세요.'}"
                    overall_feedback["rate_ref_value"] = round(ref_avg_rate, 3)
                    overall_feedback["rate_dub_value"] = round(dub_avg_rate, 3)

        ref_pitch, dub_pitch = [s["pitch"] for s in ref_json.get("segments", []) if s.get("pitch")], [s["pitch"] for s in dub_json.get("segments", []) if s.get("pitch")]
        if ref_pitch and dub_pitch:
            ref_avg_pitch, dub_avg_pitch = np.mean(ref_pitch), np.mean(dub_pitch)
            if ref_avg_pitch > 0:
                pitch_ratio = dub_avg_pitch / ref_avg_pitch
                if abs(1 - pitch_ratio) > tone_threshold:
                    overall_feedback["pitch_suggestion"] = f"전체적인 목소리 톤이 원본보다 {'높습니다. 조금 더 차분한 톤을 시도해보세요.' if pitch_ratio > 1 else '낮습니다. 조금 더 밝은 톤을 시도해보세요.'}"
                    overall_feedback["pitch_ref_value"] = round(ref_avg_pitch, 3)
                    overall_feedback["pitch_dub_value"] = round(dub_avg_pitch, 3)
        
        if overall_feedback:
            feedback_points.append({
                "dub_word": "[OVERALL]",
                **overall_feedback
            })
            
        
        # --- 2. Pause 기반 피드백 생성 ---
        ref_pauses, dub_pauses = ref_json.get("pauses", []), dub_json.get("pauses", [])
        if ref_pauses and dub_pauses:
            for dub_pause in dub_pauses:
                closest_ref_pause = min(ref_pauses, key=lambda p: abs(p["start_time"] - dub_pause["start_time"]))
                if abs(closest_ref_pause["start_time"] - dub_pause["start_time"]) < 1.0:
                    duration_delta = dub_pause["duration"] - closest_ref_pause["duration"]
                    if abs(duration_delta) > pause_threshold:
                        pause_index = dub_pause.get("pause_index", len(feedback_points))
                        feedback_points.append({
                            "dub_word": f"[PAUSE_{pause_index}]",
                            "pause_suggestion": f"{dub_pause['start_time']:.1f}초 부근의 쉼 구간을 원본({closest_ref_pause['duration']:.2f}초)처럼 약 {abs(duration_delta):.2f}초 정도 {'줄여보세요' if duration_delta > 0 else '늘려보세요'}.",
                            "pause_ref_value": round(float(closest_ref_pause['duration']), 3),
                            "pause_dub_value": round(float(dub_pause['duration']), 3),
                        })

        return {"feedback_points": feedback_points}
    
    def evaluate(self, ref_json, dub_json):
        """모든 개별 유사도 점수를 계산하고, 최종 결과 객체를 생성합니다."""
        self._validate_prosody_data(ref_json, "ref_file"); self._validate_prosody_data(dub_json, "dub_file")
        ref_pauses, dub_pauses = ref_json.get("pauses", []), dub_json.get("pauses", [])
        ref_segments, dub_segments = ref_json.get("segments", []), dub_json.get("segments", [])
        
        pause_sim = self.evaluate_pause_similarity(ref_pauses, dub_pauses)
        rate_sim = self.evaluate_speaking_rate_similarity_dtw(ref_segments, dub_segments)
        avg_pe_sim = self.evaluate_avg_pitch_energy_similarity(ref_segments, dub_segments)
        pitch_sim, energy_sim = avg_pe_sim["pitch_similarity"], avg_pe_sim["energy_similarity"]
        overall_score = (self.weights["pause"] * pause_sim + self.weights["rate"] * rate_sim + self.weights["pitch"] * pitch_sim + self.weights["energy"] * energy_sim)
        
        feedback_data = self.generate_detailed_feedback(ref_json, dub_json)
        
        return {
            "scores": {
                "rate_similarity": round(rate_sim, 3),
                "pitch_similarity": round(pitch_sim, 3),
                "energy_similarity": round(energy_sim, 3),
                "pause_similarity": round(pause_sim, 3),
                "overall_score": round(overall_score, 3)
            },
            "detailed_feedback": feedback_data
        }