from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional, Any, List

from app.core.config import settings
from app.clients.gms_client import call_gms_chat
from app.styles import DEFAULT_OVERALL_OK, DEFAULT_OVERALL_OK_BUT_QUALITY  # 필요 없으면 지워도 됨

router = APIRouter()


# =============== 요청 스키마 (Java ReviewRequest에 맞춤) ===============

class SimilarityScores(BaseModel):
    rate_similarity: float
    pitch_similarity: float
    energy_similarity: float
    pause_similarity: float
    overall_score: float


class SimilarityFeedbackPoint(BaseModel):
    dub_word: Optional[str] = None

    # rate 관련 제안
    rate_suggestion: Optional[str] = None
    rate_ref_value: Optional[float] = None
    rate_dub_value: Optional[float] = None

    # pitch 관련 제안
    pitch_suggestion: Optional[str] = None
    pitch_ref_value: Optional[float] = None
    pitch_dub_value: Optional[float] = None

    # energy 관련 제안 (Java에서는 안 보내도 됨, Optional)
    energy_suggestion: Optional[str] = None
    energy_ref_value: Optional[float] = None
    energy_dub_value: Optional[float] = None

    # pause 관련 제안
    pause_suggestion: Optional[str] = None
    pause_ref_value: Optional[float] = None
    pause_dub_value: Optional[float] = None


class SimilarityDetailedFeedback(BaseModel):
    feedback_points: List[SimilarityFeedbackPoint]


class SimilarityData(BaseModel):
    scores: SimilarityScores
    detailed_feedback: Optional[SimilarityDetailedFeedback] = None


class QualityData(BaseModel):
    mos_score: float
    wer_score: float
    avg_offset_ms: Optional[float] = None
    max_offset_ms: Optional[float] = None
    clip_rate: Optional[float] = None
    noise_hiss: Optional[float] = None
    noise_hum: Optional[float] = None
    speech_rate_wpm: Optional[float] = None


class ReviewRequest(BaseModel):
    """
    Java ReviewRequest DTO와 JSON 기준으로 매칭:

    {
      "user_id": "...",
      "project_id": "...",
      "dubbed_candidate_index": 0,
      "similarity_data": { ... },
      "quality_data": { ... }
    }
    """
    user_id: str
    project_id: str
    dubbed_candidate_index: int
    similarity_data: SimilarityData
    quality_data: QualityData


# =============== 응답 스키마 (네가 준 ReviewResponse DTO와 1:1 매칭) ===============

class ReviewData(BaseModel):
    # inner static class ReviewData에 해당
    is_pass: bool
    similarity_score: float
    quality_score: float
    mos_score: float
    wer_score: float
    overall_score: float
    translation_feedback: str
    prosody_feedback: str
    overall_feedback: str


class ReviewResponse(BaseModel):
    # top-level ReviewResponse
    user_id: str
    project_id: str
    dubbed_candidate_index: int
    review_data: ReviewData


# =============== 내부 계산 ===============

def _calc_similarity_score(sim: SimilarityData) -> float:
    # overall_score(0~1)를 0~100 점수로 변환
    return round(sim.scores.overall_score * 100, 2)


def _calc_quality_score(q: QualityData) -> float:
    """
    MOS(1~5)를 40~95점으로 매핑 후,
    clip_rate / offset / noise 기준으로 패널티 적용.
    """
    mos = max(1.0, min(5.0, q.mos_score))
    base = 40 + (mos - 1.0) * (55 / 4)

    penalty = 0
    th = settings.thresholds

    if q.clip_rate is not None and q.clip_rate > th.MAX_CLIP_RATE:
        penalty += 5
    if q.avg_offset_ms is not None and q.avg_offset_ms > th.MAX_OFFSET_MS:
        penalty += 5

    max_noise = max(q.noise_hiss or 0, q.noise_hum or 0)
    if max_noise > th.MAX_NOISE:
        penalty += 3

    return max(0, round(base - penalty, 2))


def _is_translation_ok(sim: SimilarityData) -> bool:
    return sim.scores.rate_similarity >= settings.thresholds.SIM_RATE_SIM_MIN


def _is_prosody_ok(sim: SimilarityData) -> bool:
    th = settings.thresholds
    s = sim.scores
    return (
        s.pitch_similarity >= th.SIM_PITCH_MIN
        and s.energy_similarity >= th.SIM_ENERGY_MIN
        and s.pause_similarity >= th.SIM_PAUSE_MIN
    )


# =============== 디테일 조각을 문장으로 만들어주는 헬퍼 ===============

def _extract_snippets(detailed: Optional[SimilarityDetailedFeedback]) -> List[str]:
    if not detailed or not detailed.feedback_points:
        return []

    overall = []
    pauses = []
    others = []

    for fp in detailed.feedback_points:
        line = []
        tag = fp.dub_word or "해당 구간"

        if fp.rate_suggestion:
            line.append(fp.rate_suggestion)
        if fp.pitch_suggestion:
            line.append(fp.pitch_suggestion)
        if fp.energy_suggestion:
            line.append(fp.energy_suggestion)
        if fp.pause_suggestion:
            line.append(fp.pause_suggestion)

        if not line:
            continue

        joined = f"- '{tag}' 구간: " + " ".join(line)

        if tag.startswith("[OVERALL]"):
            overall.append(joined)
        elif tag.startswith("[PAUSE"):
            pauses.append(joined)
        else:
            others.append(joined)

    merged = overall + pauses + others
    return merged[:4]


# =============== GPT로 자연어 피드백 만들기 ===============

def _gpt_nl_translation_feedback(req: ReviewRequest) -> str:
    s = req.similarity_data.scores
    messages = [
        {"role": "system", "content": "번역/길이 조정 지시를 한국어 명령형 1~2문장으로."},
        {
            "role": "user",
            "content": (
                f"말하기 속도 유사도(rate_similarity)는 {s.rate_similarity}입니다. "
                "원본과 박자가 맞도록 번역 분량을 얼마나 줄이거나 늘려야 하는지 간단히 지시하세요. "
                "예: '현재 문장이 약간 깁니다. 내용의 20% 정도를 줄여서 합성하세요.'"
            ),
        },
    ]
    res = call_gms_chat(messages)
    return (
        (res.get("raw_text") if isinstance(res, dict) and "raw_text" in res else str(res))
        if res
        else "현재 문장이 약간 깁니다. 내용의 15~20%를 줄여서 합성하세요."
    )


def _gpt_nl_prosody_feedback(req: ReviewRequest, snippets: List[str]) -> str:
    s = req.similarity_data.scores
    base_user = (
        f"피치 유사도 {s.pitch_similarity}, 에너지 유사도 {s.energy_similarity}, "
        f"쉼 유사도 {s.pause_similarity} 기준으로 prosody 조정 지시를 한국어 명령형으로 2~3문장 작성하세요. 반드시 존댓말을 사용하세요."
        "예: '피치, 에너지, 쉼의 유사도를 모두 0.0으로 설정하여 자연스러운 변화를 최소화해야합니다. "
        "각 구간의 음성 톤과 강약을 일정하게 유지하며, 쉼 없이 부드럽게 이어 말하세요. 전체적으로 평탄하고 균일한 발성으로 조정하세요.'"
    )
    if snippets:
        base_user += "\n참고 스니펫:\n" + "\n".join(snippets)

    messages = [
        {"role": "system", "content": "TTS prosody 조정 지시를 한국어 명령형으로 2~3문장."},
        {"role": "user", "content": base_user},
    ]
    res = call_gms_chat(messages)
    txt = (
        (res.get("raw_text") if isinstance(res, dict) and "raw_text" in res else str(res))
        if res
        else "전체 피치를 8~12% 낮추고, 에너지는 5% 줄인 뒤, 주요 pause는 제안대로 보정하세요."
    )

    return txt


def _gpt_overall(
    req: ReviewRequest,
    similarity_score: float,
    quality_score: float,
    snippets: List[str],
) -> str:
    s = req.similarity_data.scores
    msg = (
        f"프로젝트 {req.project_id}, 후보 {req.dubbed_candidate_index} 평가 요약입니다.\n"
        f"- 유사도 점수: {similarity_score}\n- 품질 점수: {quality_score}\n"
        f"- rate/pitch/energy/pause: "
        f"{s.rate_similarity}/{s.pitch_similarity}/{s.energy_similarity}/{s.pause_similarity}\n"
        f"- MOS: {req.quality_data.mos_score}, WER: {req.quality_data.wer_score}\n"
        "근거 구간을 바탕으로 다음 조치를 제시해 주세요. 5줄 이내."
    )
    if snippets:
        msg += "\n근거 구간:\n" + "\n".join(snippets)

    messages = [
        {"role": "system", "content": "더빙 품질 리뷰를 한국어로 5줄 이내로."},
        {"role": "user", "content": msg},
    ]
    res = call_gms_chat(messages)
    return (
        (res.get("raw_text") if isinstance(res, dict) and "raw_text" in res else str(res))
        if res
        else "유사도와 품질에 개선 여지가 있습니다. 위 근거 구간을 참고해 prosody 및 길이를 보정하세요."
    )


# =============== 엔드포인트 ===============

@router.post("", response_model=ReviewResponse)
def review_candidate(req: ReviewRequest):
    # 점수 계산
    similarity_score = _calc_similarity_score(req.similarity_data)
    quality_score = _calc_quality_score(req.quality_data)

    # 통과 여부
    is_pass = (
        req.similarity_data.scores.overall_score >= settings.thresholds.SIM_OVERALL_MIN
        and req.quality_data.mos_score >= settings.thresholds.MOS_MIN
    )

    # 스니펫 추출
    snippets = _extract_snippets(req.similarity_data.detailed_feedback)

    # 길이(번역) 피드백
    translation_feedback = (
        "1" if _is_translation_ok(req.similarity_data) else _gpt_nl_translation_feedback(req)
    )

    # prosody 피드백
    prosody_feedback = (
        "1" if _is_prosody_ok(req.similarity_data) else _gpt_nl_prosody_feedback(req, snippets)
    )

    # overall 피드백
    if translation_feedback == "1" and prosody_feedback == "1" and is_pass:
        overall_feedback = (
            "이번 더빙 후보는 유사도와 음성 품질이 모두 기준을 만족합니다. "
            "번역 길이와 prosody도 추가 조정 없이 그대로 사용하세요."
        )
    elif translation_feedback == "1" and prosody_feedback == "1" and not is_pass:
        overall_feedback = (
            "문장 길이와 prosody는 적절합니다. 다만 MOS/싱크 품질이 낮으므로 "
            "같은 설정으로 재합성하되 품질 개선에 집중하세요."
        )
    else:
        overall_feedback = _gpt_overall(req, similarity_score, quality_score, snippets)

    # overall score: similarity / quality 평균
    overall_score = round((float(similarity_score) + float(quality_score)) / 2.0, 2)

    review_data = ReviewData(
        is_pass=is_pass,
        similarity_score=float(similarity_score),
        quality_score=float(quality_score),
        mos_score=float(req.quality_data.mos_score),
        wer_score=float(req.quality_data.wer_score),
        overall_score=float(overall_score),
        translation_feedback=translation_feedback,
        prosody_feedback=prosody_feedback,
        overall_feedback=overall_feedback,
    )

    # 🔥 자바 ReviewResponse DTO와 1:1로 맞춘 응답
    return ReviewResponse(
        user_id=req.user_id,
        project_id=req.project_id,
        dubbed_candidate_index=req.dubbed_candidate_index,
        review_data=review_data,
    )
