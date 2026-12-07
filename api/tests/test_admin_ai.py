"""관리자 AI 비서(POST /admin/ai/plan · services/admin_ai.py) 단위 테스트."""

import json

import pytest

import auth
import main
from deps import get_admin_ai_asker
from schemas import User

ADMIN_ID = "00000000-0000-0000-0000-000000000001"
USER_ID = "00000000-0000-0000-0000-000000000002"
TOKENS = {
    "admin-token": User(id=ADMIN_ID, email="admin@example.com"),
    "user-token": User(id=USER_ID, email="user1@example.com"),
}
VALID_KEY = "AIzaSyExampleKey1234567890abcd"


@pytest.fixture(autouse=True)
def fake_auth(monkeypatch):
    monkeypatch.setattr(auth, "verify_token", lambda token: TOKENS.get(token))


def headers(token: str, gemini_key: str | None = None) -> dict[str, str]:
    out = {"Authorization": f"Bearer {token}"}
    if gemini_key is not None:
        out["X-Gemini-Key"] = gemini_key
    return out


def test_ai_plan_requires_admin_and_valid_input(client):
    assert client.post("/admin/ai/plan", json={"instruction": "우도 숨겨 줘"}).status_code == 401
    assert client.post("/admin/ai/plan", json={"instruction": "우도 숨겨 줘"}, headers=headers("user-token")).status_code == 403
    assert client.post("/admin/ai/plan", json={"instruction": "   "}, headers=headers("admin-token")).status_code == 422
    assert client.post(
        "/admin/ai/plan",
        json={"instruction": "우도 숨겨 줘"},
        headers=headers("admin-token", gemini_key="too-short"),
    ).status_code == 422


def test_ai_plan_with_gemini_key_filters_hallucinations_and_invalid_payloads(client):
    seen_keys: list[str] = []

    def fake_ask(system: str, prompt: str, api_key: str | None = None) -> str:
        assert "C001" in system and "성산일출봉" in system
        seen_keys.append(api_key or "")
        return json.dumps({
            "summary": "김녕해수욕장 추가와 이호테우 문구 정리를 제안합니다.",
            "actions": [
                # 유효: 새 해안 명소 추가
                {
                    "target": "coast",
                    "op": "create",
                    "spot_id": None,
                    "label": "김녕해수욕장",
                    "reason": "동쪽 해변 추가",
                    "payload": {"name": "김녕해수욕장", "region": "east", "kind": "beach", "lat": 33.55, "lng": 126.75},
                },
                # 유효: DB 에 있는 C001 수정
                {
                    "target": "coast",
                    "op": "update",
                    "spot_id": "C001",
                    "label": "이호테우해수욕장",
                    "reason": "아이 팁 정리",
                    "payload": {"kid_tip": "방파제는 어른 손을 꼭 잡고 걸어요."},
                },
                # 차단: DB 에 없는 지어낸 ID
                {
                    "target": "coast",
                    "op": "hide",
                    "spot_id": "C999",
                    "label": "없는곳",
                    "payload": {"hidden": True},
                },
                # 차단: 영구 삭제 시도
                {
                    "target": "spot",
                    "op": "delete",
                    "spot_id": 1,
                    "label": "성산일출봉",
                    "payload": {},
                },
                # 차단: 제주 밖 좌표
                {
                    "target": "spot",
                    "op": "create",
                    "spot_id": None,
                    "label": "서울남산",
                    "payload": {"title": "서울남산", "category": "관광지", "area": "동부", "lat": 37.55, "lng": 126.99},
                },
            ],
        })

    main.app.dependency_overrides[get_admin_ai_asker] = lambda: fake_ask
    res = client.post(
        "/admin/ai/plan",
        json={"instruction": "김녕해수욕장 추가하고 이호테우 문구 정리해 줘", "target": "coast"},
        headers=headers("admin-token", gemini_key=VALID_KEY),
    )
    assert res.status_code == 200
    body = res.json()
    assert seen_keys == [VALID_KEY]
    assert body["source"] == "ai"
    assert len(body["actions"]) == 2
    assert body["actions"][0]["op"] == "create" and body["actions"][0]["payload"]["name"] == "김녕해수욕장"
    assert body["actions"][1]["op"] == "update" and body["actions"][1]["spot_id"] == "C001"


def test_ai_plan_rule_fallback_without_key_or_on_gemini_failure(client):
    # 키 없이도 DB 에 있는 명소 숨김 초안을 안전하게 생성
    res_hide = client.post(
        "/admin/ai/plan",
        json={"instruction": "우도 해안 명소 임시 숨김 처리해 줘", "target": "coast"},
        headers=headers("admin-token"),
    )
    assert res_hide.status_code == 200
    body_hide = res_hide.json()
    assert body_hide["source"] == "rule"
    assert len(body_hide["actions"]) == 1
    assert body_hide["actions"][0]["spot_id"] == "C005" and body_hide["actions"][0]["op"] == "hide"

    # 키 없이 추가 요청 → 규칙 초안 생성
    res_create = client.post(
        "/admin/ai/plan",
        json={"instruction": "'김녕해수욕장' 동쪽 해변 새로 추가해 줘", "target": "coast"},
        headers=headers("admin-token"),
    )
    assert res_create.status_code == 200
    body_create = res_create.json()
    assert body_create["source"] == "rule"
    assert body_create["actions"][0]["op"] == "create"
    assert body_create["actions"][0]["payload"]["name"] == "김녕해수욕장"
    assert body_create["actions"][0]["payload"]["region"] == "east"

    # Gemini 호출이 예외를 던져도 500 없이 규칙 응답으로 안전하게 내려감
    def broken(*_args, **_kwargs):
        raise RuntimeError("network down")

    main.app.dependency_overrides[get_admin_ai_asker] = lambda: broken
    res_err = client.post(
        "/admin/ai/plan",
        json={"instruction": "전체 문구를 예쁘게 다듬어 줘"},
        headers=headers("admin-token", gemini_key=VALID_KEY),
    )
    assert res_err.status_code == 200
    assert res_err.json()["source"] == "rule"
