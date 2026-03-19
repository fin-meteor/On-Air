# patch_utmosv2_windows.py
import io, os, sys, pathlib, re

site = pathlib.Path(sys.executable).parent.parent / "Lib" / "site-packages"
target = site / "utmosv2" / "utils" / "_download.py"

print(f"[i] patch target: {target}")
src = target.read_text(encoding="utf-8")

# 이미 패치됐으면 스킵
if "snapshot_download(" in src:
    print("[i] already patched. nothing to do.")
    sys.exit(0)

# download_pretrained_weights_from_hf 함수 본문을 snapshot_download로 치환
patched = re.sub(
    r"def\s+download_pretrained_weights_from_hf\(.*?\):\s*[\s\S]*?^\s*return\s+.*?$",
    r'''def download_pretrained_weights_from_hf(config, fold):
    """
    Windows에서 외부 커맨드(subprocess) 대신 Hugging Face Hub API를 사용해
    사전학습 가중치를 내려받는다.
    """
    from huggingface_hub import snapshot_download
    from pathlib import Path

    # utmosv2가 기대하는 로컬 저장 디렉터리
    cache_dir = Path.home() / ".cache" / "utmosv2" / "models" / "fusion_stage3"
    cache_dir.mkdir(parents=True, exist_ok=True)

    # UTMOSv2 가중치는 HF Space에 저장되어 있음
    # 예) spaces/sarulab-speech/UTMOSv2 /models/fusion_stage3/...
    local_dir = snapshot_download(
        repo_id="spaces/sarulab-speech/UTMOSv2",
        local_dir=str(cache_dir.parent),      # .../models/ 하위에 내려받기
        allow_patterns=["models/fusion_stage3/*"],  # 필요한 파일만
        ignore_patterns=["*.png", "*.jpg", "*.gif", "*.md"],
        local_dir_use_symlinks=False,         # Windows symlink 문제 회피
        resume_download=True
    )

    # utmosv2의 이후 경로 참조를 존중하기 위해 단순 리턴
    return str(cache_dir)
''',
    src,
    flags=re.MULTILINE
)

backup = target.with_suffix("._bak.py")
backup.write_text(src, encoding="utf-8")
target.write_text(patched, encoding="utf-8")
print("[✓] patched. backup saved as", backup)
