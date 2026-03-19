import json
import os
import shutil
import tempfile
import uuid

from app.core.config import Config
from app.utils.audio_tools import (
    detect_language,
    ensure_dir,
    unique_path,
    run_mfa_align,
    extract_prosody_json
)


class ProsodyAgent:
    """Prosody 추출 에이전트"""
    
    def __init__(self):
        self.config = Config
        self.language_models = self.config.LANGUAGE_MODELS
        self.output_directory = self.config.OUTPUT_DIRECTORY
    
    def validate_language(self, language: str) -> bool:
        """언어 유효성 검사"""
        return language in self.language_models
    
    def get_language_config(self, language: str) -> dict:
        """언어별 설정 가져오기"""
        if not self.validate_language(language):
            raise ValueError(f"지원하지 않는 언어: {language}")
        return self.language_models[language]
    
    async def process_audio(
        self,
        wav_bytes: bytes,
        text: str,
        basename: str = None,
        language: str = None,
        allow_overwrite: bool = False,
    ) -> dict:
        """음성 파일 처리 및 Prosody 추출"""
        
        detected_lang = language or detect_language(text)
        
        if not self.validate_language(detected_lang):
            raise ValueError(
                f"지원하지 않는 언어: {detected_lang}. "
                f"'korean' 또는 'english'만 가능합니다."
            )
        
        lang_config = self.get_language_config(detected_lang)
        acoustic_model = lang_config["acoustic"]
        dictionary = lang_config["dictionary"]
        pitch_floor = lang_config["pitch_floor"]
        pitch_ceiling = lang_config["pitch_ceiling"]
        
        base = basename or f"utt_{uuid.uuid4().hex}"
        
        workdir = tempfile.mkdtemp(prefix=self.config.TEMP_DIR_PREFIX)
        corpus_dir = os.path.join(workdir, "corpus")
        output_dir = os.path.join(workdir, "mfa_output")
        os.makedirs(corpus_dir, exist_ok=True)
        os.makedirs(output_dir, exist_ok=True)
        
        wav_path = os.path.join(corpus_dir, f"{base}.wav")
        lab_path = os.path.join(corpus_dir, f"{base}.lab")
        
        try:
            with open(wav_path, "wb") as f:
                f.write(wav_bytes)
            
            if not isinstance(text, str):
                raise ValueError("text는 문자열이어야 합니다.")
            with open(lab_path, "w", encoding="utf-8") as f:
                f.write(text.strip() + "\n")
            
            run_mfa_align(
                corpus_dir=corpus_dir,
                output_dir=output_dir,
                dictionary=dictionary,
                acoustic_model=acoustic_model
            )
            
            tg_path = os.path.join(output_dir, f"{base}.TextGrid")
            if not os.path.exists(tg_path):
                candidates = [
                    p for p in os.listdir(output_dir)
                    if p.lower().endswith(".textgrid")
                ]
                if candidates:
                    tg_path = os.path.join(output_dir, candidates[0])
                else:
                    raise FileNotFoundError("MFA 결과 TextGrid를 찾을 수 없습니다.")
            
            result = extract_prosody_json(
                wav_path=wav_path,
                textgrid_path=tg_path,
                pitch_floor=pitch_floor,
                pitch_ceiling=pitch_ceiling
            )
            
            ensure_dir(self.output_directory)
            if allow_overwrite:
                final_textgrid_path = os.path.join(
                    self.output_directory, f"{base}.TextGrid"
                )
                final_json_path = os.path.join(
                    self.output_directory, f"{base}.json"
                )
            else:
                final_textgrid_path = unique_path(
                    self.output_directory, base, ".TextGrid"
                )
                final_json_path = unique_path(
                    self.output_directory, base, ".json"
                )
            
            shutil.copy2(tg_path, final_textgrid_path)
            with open(final_json_path, 'w', encoding='utf-8') as f:
                json.dump(result, f, ensure_ascii=False, indent=4)
            
            result["detected_language"] = detected_lang
            result["saved_files"] = {
                "textgrid_path": final_textgrid_path,
                "json_path": final_json_path
            }
            
            return result
        
        finally:
            shutil.rmtree(workdir, ignore_errors=True)
