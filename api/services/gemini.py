"""Gemini 에게 묻기. 바당이 챗봇(services/badang_chat.py)이 씁니다.

새 패키지를 더하지 않으려고, 이미 쓰는 httpx 로 Gemini REST(generateContent)를 바로 부릅니다.
키는 api/.env 의 GEMINI_API_KEY 에만 있고, 주소(URL)가 아니라 머리글(x-goog-api-key)로 보내 로그에 남지 않게 합니다.
"""

import httpx

from config import settings

URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
TIMEOUT_SECONDS = 15


def ask_gemini(system: str, turns: list[dict]) -> str:
    """system = 바당이 지시문, turns = [{"role": "user"|"model", "text": ...}] (마지막이 이번 질문).
    답 글을 돌려줍니다. 실패하면 예외를 던지고, 부르는 쪽이 AI 없는 답으로 바꿉니다."""
    body = {
        "systemInstruction": {"parts": [{"text": system}]},
        "contents": [{"role": t["role"], "parts": [{"text": t["text"]}]} for t in turns],
        "generationConfig": {
            "temperature": 0.6,
            "maxOutputTokens": 512,
            # 생각(thinking)을 끄면 답이 훨씬 빨라요. 짧은 안내 답이라 생각이 없어도 충분해요.
            "thinkingConfig": {"thinkingBudget": 0},
        },
    }
    res = httpx.post(
        URL.format(model=settings.gemini_model),
        headers={"x-goog-api-key": settings.gemini_api_key},
        json=body,
        timeout=TIMEOUT_SECONDS,
    )
    res.raise_for_status()
    parts = res.json()["candidates"][0]["content"]["parts"]
    text = "".join(p.get("text", "") for p in parts).strip()
    if not text:
        raise ValueError("Gemini 가 빈 답을 줬어요")
    return text


def ask_gemini_json(system: str, user_text: str, api_key: str | None = None) -> str:
    """관리자 AI 비서용 JSON 응답 호출. api_key 가 있으면 그 키를 이번 요청에만 씁니다(저장 안 함)."""
    key = (api_key or settings.gemini_api_key).strip()
    if not key:
        raise ValueError("Gemini API 키가 비어 있어요")
    body = {
        "systemInstruction": {"parts": [{"text": system}]},
        "contents": [{"role": "user", "parts": [{"text": user_text}]}],
        "generationConfig": {
            "temperature": 0.2,
            "maxOutputTokens": 1024,
            "responseMimeType": "application/json",
            "thinkingConfig": {"thinkingBudget": 0},
        },
    }
    res = httpx.post(
        URL.format(model=settings.gemini_model),
        headers={"x-goog-api-key": key},
        json=body,
        timeout=TIMEOUT_SECONDS,
    )
    res.raise_for_status()
    parts = res.json()["candidates"][0]["content"]["parts"]
    text = "".join(p.get("text", "") for p in parts).strip()
    if not text:
        raise ValueError("Gemini 가 빈 JSON 답을 줬어요")
    return text
