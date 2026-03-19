# app/agent/audio_analysis.py
import librosa
import numpy as np

def analyze_wave_basic(path: str, hyp_text: str | None = None, ref_text: str | None = None):
    try:
        y, sr = librosa.load(path, sr=None, mono=True)
    except Exception:
        # 못 읽으면 분석 스킵
        return {}

    # STFT
    # n_fft는 자유지만, 아래에서 무조건 S.shape[0]을 기준으로 마스크를 만든다
    S = np.abs(librosa.stft(y, n_fft=1024))
    n_bins, n_frames = S.shape  # 예: 513, T

    # 에너지
    total_energy = float(np.sum(S)) or 1.0  # 0 나눗셈 방지

    # 주파수축 만들기: n_bins 길이에 맞추기
    freqs = np.linspace(0, sr / 2, n_bins)  # 0 ~ Nyquist 까지 513개

    # ----------- 대역 마스크를 "n_bins" 기준으로 만든다 -----------
    # hiss: 중고역 (예: 4kHz~8kHz)
    hiss_band = (freqs >= 4000) & (freqs <= 8000)
    # hum: 저역 (예: 50~200Hz)
    hum_band = (freqs >= 50) & (freqs <= 200)

    # 지금은 그냥 비율로만 보기
    noise_hiss = float(np.sum(S[hiss_band, :]) / total_energy) if np.any(hiss_band) else 0.0
    noise_hum = float(np.sum(S[hum_band, :]) / total_energy) if np.any(hum_band) else 0.0

    # 클리핑 비율 (대충 RMS 대비 너무 큰 샘플 비율)
    rms = float(np.sqrt(np.mean(y**2))) or 1e-6
    clip_thresh = rms * 8.0
    clip_rate = float(np.mean(np.abs(y) > clip_thresh))

    # 말속도는 대충 텍스트 길이로 추정 (진짜 정확하게 하려면 VAD 필요)
    speech_rate_wpm = None
    if hyp_text:
        # 단어 수 / (실제 길이(초)/60)
        dur_sec = len(y) / sr
        w = len(hyp_text.strip().split())
        if dur_sec > 0:
            speech_rate_wpm = float(w / (dur_sec / 60.0))

    # 오프셋은 지금은 계산 못하니까 None
    return {
        "avg_offset_ms": None,
        "max_offset_ms": None,
        "clip_rate": clip_rate,
        "noise_hiss": noise_hiss,
        "noise_hum": noise_hum,
        "speech_rate_wpm": speech_rate_wpm,
    }
