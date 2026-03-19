# app/evaluation/__init__.py

from .mos import MOSModel, evaluate_mos
from .wer import evaluate_wer, WhisperSTT

# ✅ 전역 캐시 (모델 재사용)
_mos_model = None
_stt_model = None

def evaluate_quality(audio_path, reference_text):
    global _mos_model, _stt_model

    if _mos_model is None:
        _mos_model = MOSModel()         # UTMOSv2 1회만 로드
    if _stt_model is None:
        _stt_model = WhisperSTT()       # Whisper도 마찬가지

    mos_score = evaluate_mos(audio_path, _mos_model)
    wer_pack  = evaluate_wer(audio_path, reference_text, stt=_stt_model)

    return {
        "mos_score": mos_score,
        "wer_score": wer_pack["wer"],
        "cer_score": wer_pack["cer"],
        "hyp_text":  wer_pack["hyp_text"],
    }
