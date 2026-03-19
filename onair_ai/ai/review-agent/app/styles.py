# app/styles.py
# 지금은 안 쓰지만, 메시지 template 넣을 자리
DEFAULT_OVERALL_OK = (
    "이번 더빙 후보는 유사도와 음성 품질이 모두 기준을 만족합니다. "
    "번역 길이와 prosody도 추가 조정 없이 그대로 다음 단계에서 사용해도 됩니다."
)

DEFAULT_OVERALL_OK_BUT_QUALITY = (
    "문장 길이와 prosody는 적절합니다. 다만 음성 품질(MOS) 또는 싱크가 기준에 약간 못 미치므로 "
    "합성 파라미터를 유지한 채로 음원 품질만 다시 확보해서 재합성하는 것을 권장합니다."
)
