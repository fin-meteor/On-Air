# app/evaluation/mos.py
from __future__ import annotations
from dataclasses import dataclass
from typing import Optional
from huggingface_hub import snapshot_download
from pathlib import Path
import numpy as np
import shutil

@dataclass
class MOSConfig:
    pretrained: bool = True

from huggingface_hub import snapshot_download
from pathlib import Path
import shutil, os

import torch.utils.data as tud

_DATALOADER_PATCHED = False

def _patch_dataloader_single_worker():
    global _DATALOADER_PATCHED
    if _DATALOADER_PATCHED:
        return
    _DATALOADER_PATCHED = True

    _orig_init = tud.DataLoader.__init__

    def _patched_init(self, *args, **kwargs):
        # 안전 기본값 강제
        kwargs["num_workers"] = 0
        kwargs["pin_memory"] = False
        kwargs["persistent_workers"] = False
        return _orig_init(self, *args, **kwargs)

    tud.DataLoader.__init__ = _patched_init

CKPTS = [f"fold{i}_s42_best_model.pth" for i in range(5)]

def _all_present(d: Path) -> bool:
    return d.exists() and all((d / n).exists() for n in CKPTS)

def _ensure_fusion_stage3_via_hf() -> str:
    r"""
    최종 위치:
      %USERPROFILE%\.cache\utmosv2\models\fusion_stage3\fold{0..4}_s42_best_model.pth
    이미 있으면 절대 다시 받지 않는다.
    """
    cache_root = Path.home() / ".cache" / "utmosv2" / "models"
    fusion_dir = cache_root / "fusion_stage3"
    fusion_dir.mkdir(parents=True, exist_ok=True)

    # 0) 이미 있으면 끝!
    if _all_present(fusion_dir):
        return str(fusion_dir)

    # 1) 환경변수로 스킵 가능 (원하면 수동 복사 후 강제 스킵)
    if os.getenv("UTMOSV2_SKIP_DOWNLOAD") == "1":
        if not _all_present(fusion_dir):
            raise FileNotFoundError(f"UTMOS checkpoints missing in {fusion_dir}")
        return str(fusion_dir)

    # 2) 임시 폴더로만 다운로드
    tmp_dir = cache_root / "_hf_tmp"
    if tmp_dir.exists():
        shutil.rmtree(tmp_dir)
    tmp_dir.mkdir(parents=True, exist_ok=True)

    # 3) Space에서 필요한 패턴만 받기 (최소화)
    snapshot_download(
        repo_id="sarulab-speech/UTMOSv2",
        repo_type="space",
        local_dir=str(tmp_dir),
        allow_patterns=[
            "models/fusion_stage3/fold*_s42_best_model.pth",
            "fusion_stage3/fold*_s42_best_model.pth",
        ],
        # 최신 hub에선 resume 강제라 옵션 필요X. force_download=False가 기본.
    )

    # 4) 실제 받은 위치 탐색 → 최종 위치로 이동
    candidates = [
        tmp_dir / "models" / "fusion_stage3",
        tmp_dir / "fusion_stage3",
    ]
    moved = 0
    for src in candidates:
        if src.exists():
            for p in src.glob("fold*_s42_best_model.pth"):
                dst = fusion_dir / p.name
                if not dst.exists():
                    shutil.move(str(p), str(dst))
                moved += 1
            break

    # 5) 정리 + 최종 검증
    try:
        shutil.rmtree(tmp_dir)
    except Exception:
        pass

    if not _all_present(fusion_dir):
        raise FileNotFoundError(f"Missing checkpoints under {fusion_dir}")

    return str(fusion_dir)

def _patch_all_utmos_downloads():
    """
    utils._download 와 _core.create 모듈 양쪽의 download_pretrained_weights_from_hf 를
    HF-API 버전으로 강제 교체한다.
    """
    import utmosv2
    # 1) utils._download 모듈 객체
    from utmosv2.utils import _download as dlmod
    # 2) _core.create 모듈(여기에 import-as로 이름 고정돼 있을 수 있음)
    from utmosv2._core import create as createmod

    def _patched(config, fold):
        # fold는 쓰지 않아도 됨. 필요한 파일을 한 번에 받는다.
        return _ensure_fusion_stage3_via_hf()

    # 모듈 레벨 심볼 교체
    dlmod.download_pretrained_weights_from_hf = _patched          # utils 쪽
    createmod.download_pretrained_weights_from_hf = _patched      # create 쪽(중요!)
    return utmosv2  # import 핸들 돌려줌

_UTMOS_READY = False  # 모듈 전역 플래그

class MOSModel:
    def __init__(self, cfg: MOSConfig = MOSConfig()):
        global _UTMOS_READY
        self.cfg = cfg
        self._last_error = None

        # 1) DataLoader 단일 워커 강제 (timm/utmosv2와 호환)
        _patch_dataloader_single_worker()

        # 2) 체크포인트 준비(이미 있으면 즉시 리턴하도록 _ensure_* 구현돼 있어야 함)
        if not _UTMOS_READY:
            _ensure_fusion_stage3_via_hf()
            _UTMOS_READY = True

        # 3) CUDA 비활성(현재 torch가 CPU 빌드면 안전장치)
        os.environ.setdefault("CUDA_VISIBLE_DEVICES", "-1")

        # 4) 모델 로드
        import utmosv2
        self._model = utmosv2.create_model(pretrained=cfg.pretrained)

    def predict_mos(self, audio_path: str) -> float:
        try:
            # ★ CPU 강제
            mos_value = float(self._model.predict(input_path=audio_path, device="cpu"))
            if not np.isfinite(mos_value):
                return -1.0
            return max(1.0, min(5.0, mos_value))
        except Exception as e:
            # (선택) 디버그용
            self._last_error = f"{type(e).__name__}: {e}"
            return -1.0

def evaluate_mos(audio_path: str, model: Optional[MOSModel] = None) -> float:
    model = model or MOSModel()
    return model.predict_mos(audio_path)
