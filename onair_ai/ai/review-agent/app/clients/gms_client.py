# app/clients/gms_client.py
import json
from typing import Any, Dict, List, Optional

import requests

from app.core.config import settings


def call_gms_chat(messages: List[Dict[str, Any]]) -> Optional[Any]:
    """
    GMS 프록시(OpenAI 호환)로 GPT 호출.
    - 성공: content를 dict로 파싱해서 반환하거나 그냥 텍스트로 반환
    - 실패: None
    """
    if not settings.gms.ENABLED or not settings.gms.API_KEY:
        return None

    payload = {
        "model": settings.gms.MODEL,
        "messages": messages,
        "max_tokens": settings.gms.MAX_TOKENS,
        "temperature": settings.gms.TEMPERATURE,
    }

    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {settings.gms.API_KEY}",
    }

    try:
        resp = requests.post(
            settings.gms.BASE_URL,
            headers=headers,
            data=json.dumps(payload),
            timeout=10,
        )
        resp.raise_for_status()
        data = resp.json()

        # 디버그용
        print("[GMS] requested model:", settings.gms.MODEL)
        print("[GMS] actual model:", data.get("model"))
        print("[GMS] usage:", data.get("usage"))

        content = data["choices"][0]["message"]["content"]

        # 우리가 JSON으로 달라고 했으면 여기서 파싱
        try:
            return json.loads(content)
        except json.JSONDecodeError:
            return content
    except Exception as e:
        print("[GMS] error:", e)
        return None
