"""관리자 주소(/admin/*)와 /me 동작 단위 테스트."""

import pytest

import auth
from schemas import User

ADMIN_ID = "00000000-0000-0000-0000-000000000001"
USER1_ID = "00000000-0000-0000-0000-000000000002"
USER2_ID = "00000000-0000-0000-0000-000000000003"
MISSING_ID = "00000000-0000-0000-0000-000000000099"

TOKENS = {
    "admin-token": User(id=ADMIN_ID, email="ADMIN@example.com"),  # 대소문자 섞여도 관리자로 인식
    "user-token": User(id=USER1_ID, email="user1@example.com"),
    "suspended-token": User(id=USER2_ID, email="user2@jeju.kr"),
}


@pytest.fixture(autouse=True)
def fake_token_verifier(monkeypatch):
    monkeypatch.setattr(auth, "verify_token", lambda token: TOKENS.get(token))


def headers(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


# ---------------------------------------------------------------- 인증 · 권한


def test_unauthenticated_and_bad_token_return_401(client):
    assert client.get("/me").status_code == 401
    assert client.get("/me", headers=headers("wrong-token")).status_code == 401
    assert client.get("/admin/users").status_code == 401
    assert client.get("/admin/spots", headers=headers("wrong-token")).status_code == 401


def test_me_reports_admin_and_suspended_status(client):
    admin = client.get("/me", headers=headers("admin-token")).json()
    assert admin == {"id": ADMIN_ID, "email": "ADMIN@example.com", "is_admin": True, "suspended": False}

    normal = client.get("/me", headers=headers("user-token")).json()
    assert normal == {"id": USER1_ID, "email": "user1@example.com", "is_admin": False, "suspended": False}

    suspended = client.get("/me", headers=headers("suspended-token")).json()
    assert suspended["is_admin"] is False and suspended["suspended"] is True


def test_non_admin_calling_any_admin_endpoint_returns_403(client):
    h = headers("user-token")
    assert client.get("/admin/users", headers=h).status_code == 403
    assert client.patch(f"/admin/users/{USER2_ID}", json={"suspended": False}, headers=h).status_code == 403
    assert client.get("/admin/spots", headers=h).status_code == 403
    assert client.post("/admin/spots", json={"title": "새 곳", "category": "관광지", "area": "동부"}, headers=h).status_code == 403
    assert client.patch("/admin/spots/1", json={"hidden": True}, headers=h).status_code == 403


# ---------------------------------------------------------------- 사용자 관리


def test_admin_users_list_search_and_cursor_paging(client):
    h = headers("admin-token")
    first = client.get("/admin/users", params={"size": 2}, headers=h).json()
    # 최근 가입(no 큰 순): 3 → 2
    assert [u["id"] for u in first["items"]] == [USER2_ID, USER1_ID]
    assert first["next_cursor"] == 2

    second = client.get("/admin/users", params={"size": 2, "cursor": first["next_cursor"]}, headers=h).json()
    assert [u["id"] for u in second["items"]] == [ADMIN_ID]
    assert second["next_cursor"] is None

    searched = client.get("/admin/users", params={"q": "jeju.kr"}, headers=h).json()
    assert [u["id"] for u in searched["items"]] == [USER2_ID]


def test_admin_cannot_suspend_self_but_can_toggle_others(client):
    h = headers("admin-token")
    self_res = client.patch(f"/admin/users/{ADMIN_ID}", json={"suspended": True}, headers=h)
    assert self_res.status_code == 400
    assert "자기 자신" in self_res.json()["detail"]

    suspended = client.patch(f"/admin/users/{USER1_ID}", json={"suspended": True}, headers=h)
    assert suspended.status_code == 200
    assert suspended.json()["suspended"] is True

    restored = client.patch(f"/admin/users/{USER1_ID}", json={"suspended": False}, headers=h)
    assert restored.status_code == 200
    assert restored.json()["suspended"] is False

    assert client.patch(f"/admin/users/{MISSING_ID}", json={"suspended": True}, headers=h).status_code == 404


# ---------------------------------------------------------------- 여행지 관리 (CRUD · 숨김)


def test_hide_and_unhide_spot_visibility(client):
    h = headers("admin-token")
    # 1) 숨김 처리
    hid = client.patch("/admin/spots/1", json={"hidden": True}, headers=h)
    assert hid.status_code == 200 and hid.json()["hidden"] is True

    # 일반 목록 · 상세에서는 안 보임
    public_ids = [s["id"] for s in client.get("/spots").json()["items"]]
    assert 1 not in public_ids
    assert client.get("/spots/1").status_code == 404

    # 관리자 목록에서는 보이고, hidden=true 필터로도 조회됨
    admin_all = client.get("/admin/spots", headers=h).json()
    assert 1 in [s["id"] for s in admin_all["items"]]
    admin_hidden = client.get("/admin/spots", params={"hidden": True}, headers=h).json()
    assert [s["id"] for s in admin_hidden["items"]] == [1]

    # 2) 다시 보이기
    shown = client.patch("/admin/spots/1", json={"hidden": False}, headers=h)
    assert shown.status_code == 200 and shown.json()["hidden"] is False
    assert client.get("/spots/1").status_code == 200
    assert 1 in [s["id"] for s in client.get("/spots").json()["items"]]


def test_admin_create_spot_and_validation(client):
    h = headers("admin-token")
    created = client.post(
        "/admin/spots",
        json={
            "title": "  김녕해수욕장  ",
            "category": "관광지",
            "area": "동부",
            "one_liner": "에메랄드빛 바다",
            "theme_tags": ["바다", "아이와"],
            "lat": 33.557,
            "lng": 126.759,
        },
        headers=h,
    )
    assert created.status_code == 201
    spot = created.json()
    assert spot["title"] == "김녕해수욕장"
    assert spot["source"] == "admin" and spot["hidden"] is False

    # 잘못된 값들: 빈 제목, 제주 밖 좌표, 목록에 없는 분류/지역/테마
    assert client.post("/admin/spots", json={"title": "   ", "category": "관광지", "area": "동부"}, headers=h).status_code == 422
    assert client.post("/admin/spots", json={"title": "서울남산", "category": "관광지", "area": "동부", "lat": 37.55, "lng": 126.99}, headers=h).status_code == 422
    assert client.post("/admin/spots", json={"title": "동쪽밖", "category": "관광지", "area": "동부", "lat": 33.4, "lng": 129.0}, headers=h).status_code == 422
    assert client.post("/admin/spots", json={"title": "없는분류", "category": "우주선", "area": "동부"}, headers=h).status_code == 422
    assert client.post("/admin/spots", json={"title": "없는지역", "category": "관광지", "area": "서울"}, headers=h).status_code == 422
    assert client.post("/admin/spots", json={"title": "없는테마", "category": "관광지", "area": "동부", "theme_tags": ["우주"]}, headers=h).status_code == 422


def test_admin_patch_spot_partial_update_and_validation(client):
    h = headers("admin-token")
    # 보낸 칸(one_liner)만 고쳐지고 나머지(title · area)는 유지
    patched = client.patch("/admin/spots/1", json={"one_liner": "새 한 줄 소개"}, headers=h)
    assert patched.status_code == 200
    body = patched.json()
    assert body["one_liner"] == "새 한 줄 소개"
    assert body["title"] == "성산일출봉" and body["area"] == "동부"

    # 빈 본문 400, null 422, 공백 제목 422, 제주 밖 좌표 422, 없는 번호 404
    assert client.patch("/admin/spots/1", json={}, headers=h).status_code == 400
    assert client.patch("/admin/spots/1", json={"title": None}, headers=h).status_code == 422
    assert client.patch("/admin/spots/1", json={"title": "   "}, headers=h).status_code == 422
    assert client.patch("/admin/spots/1", json={"lat": 37.5}, headers=h).status_code == 422
    assert client.patch("/admin/spots/9999", json={"title": "없음"}, headers=h).status_code == 404


def test_admin_spots_search_and_cursor_paging(client):
    h = headers("admin-token")
    p1 = client.get("/admin/spots", params={"size": 5}, headers=h).json()
    assert len(p1["items"]) == 5 and p1["next_cursor"] == 5 and p1["total"] == 12
    p2 = client.get("/admin/spots", params={"size": 5, "cursor": p1["next_cursor"]}, headers=h).json()
    assert len(p2["items"]) == 5 and p2["next_cursor"] == 10 and p2["total"] is None
    p3 = client.get("/admin/spots", params={"size": 5, "cursor": p2["next_cursor"]}, headers=h).json()
    assert len(p3["items"]) == 2 and p3["next_cursor"] is None

    searched = client.get("/admin/spots", params={"q": "폭포"}, headers=h).json()
    assert [s["id"] for s in searched["items"]] == [4]
