# app/evaluation/wer.py
from __future__ import annotations
from dataclasses import dataclass
from typing import Optional, Dict, Any
import re

import torch
from jiwer import wer, cer
from transformers import AutoModelForSpeechSeq2Seq, AutoProcessor, pipeline


def _normalize_text(s: str) -> str:
    # 간단 전처리(대소문자/공백/기호)
    s = s.lower().strip()
    s = re.sub(r"[^\w\s']", " ", s)  # 특수문자 제거(하이픈/마침표 등)
    s = re.sub(r"\s+", " ", s)
    return s


@dataclass
class WhisperConfig:
    model_id: str = "openai/whisper-large-v3"
    chunk_length_s: Optional[int] = 30   # 긴 오디오 처리(권장 30s)
    batch_size: int = 8                  # 장비에 맞게 조절
    device: Optional[str] = None         # "cuda:0" | "cpu" (None이면 자동)
    dtype: Optional[torch.dtype] = None  # None이면 자동(fp16 on cuda)


class WhisperSTT:
    """
    HF Transformers 파이프라인으로 Whisper large-v3 로드 & 전사.
    실패 시 빈 문자열("") 반환하여 WER=1.0 로 처리되도록 함.
    """
    def __init__(self, cfg: WhisperConfig = WhisperConfig()):
        self.cfg = cfg
        device = cfg.device or ("cuda:0" if torch.cuda.is_available() else "cpu")
        dtype = cfg.dtype or (torch.float16 if torch.cuda.is_available() else torch.float32)

        model = AutoModelForSpeechSeq2Seq.from_pretrained(
            cfg.model_id, torch_dtype=dtype, low_cpu_mem_usage=True, use_safetensors=True
        ).to(device)
        proc = AutoProcessor.from_pretrained(cfg.model_id)

        self._pipe = pipeline(
            "automatic-speech-recognition",
            model=model,
            tokenizer=proc.tokenizer,
            feature_extractor=proc.feature_extractor,
            chunk_length_s=cfg.chunk_length_s,
            batch_size=cfg.batch_size,
            torch_dtype=dtype,
            device=device,
        )

    def transcribe(self, audio_path: str, language: Optional[str] = None) -> str:
        try:
            gen_kwargs = {}
            if language:
                gen_kwargs["language"] = language  # 필요 시 고정 언어 설정
            out = self._pipe(audio_path, generate_kwargs=gen_kwargs)
            # transformers 파이프라인은 {"text": "..."} 반환
            return out.get("text", "") if isinstance(out, dict) else ""
        except Exception:
            # Case 2: STT 비어있음/실패 → 빈 문자열 반환 → 아래에서 WER=1.0 처리
            return ""


def evaluate_wer(audio_path: str, reference_text: str,
                 stt: Optional[WhisperSTT] = None,
                 language: Optional[str] = None) -> Dict[str, Any]:
    """
    Returns:
        {
          "wer": float,  # 0.0~1.0, STT empty면 1.0, 실행 실패 등 예외는 -1.0
          "cer": float,  # 선택적으로 함께 산출
          "hyp_text": str
        }
    """
    try:
        stt = stt or WhisperSTT()
        hyp_text = stt.transcribe(audio_path, language=language) or ""

        # Case 2: STT 인식 결과가 비어 있는 경우 → WER=1.0
        hyp_norm = _normalize_text(hyp_text)
        ref_norm = _normalize_text(reference_text or "")

        if len(ref_norm.strip()) == 0:
            # ref_text가 비어있으면 정의 불가 → -1.0로 명시
            return {"wer": -1.0, "cer": -1.0, "hyp_text": hyp_text}

        if len(hyp_norm.strip()) == 0:
            return {"wer": 1.0, "cer": 1.0, "hyp_text": hyp_text}

        wer_val = float(wer(ref_norm, hyp_norm))
        cer_val = float(cer(ref_norm, hyp_norm))
        # 안전 범위 보정
        wer_val = min(max(wer_val, 0.0), 1.0)
        cer_val = min(max(cer_val, 0.0), 1.0)
        return {"wer": wer_val, "cer": cer_val, "hyp_text": hyp_text}

    except Exception:
        # Case 1: 평가 모델 실행 오류 → -1.0
        return {"wer": -1.0, "cer": -1.0, "hyp_text": ""}
