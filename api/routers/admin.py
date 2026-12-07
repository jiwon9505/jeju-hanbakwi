"""관리자만 쓰는 주소: 사용자 목록 · 이용 정지/해제, 여행지 목록 · 추가 · 수정 · 숨김/다시 보이기.

모든 주소에 get_admin_user 를 붙입니다(아래 router 의 dependencies).
관리자인지는 서버 환경변수 ADMIN_EMAILS 로만 판단합니다.
지우는(DELETE) 주소는 두지 않고, 사용자는 이용 정지하고 여행지는 숨깁니다(둘 다 되돌릴 수 있음).
"""

import uuid

from fastapi import APIRouter, Depends, Header, HTTPException, Query

from auth import get_admin_user
from config import settings
from constants import AREAS, CATEGORIES, KINDS, REGIONS, THEMES
from deps import get_admin_ai_asker
from repo import get_repo
from schemas import (
    AdminAiPlanReply,
    AdminAiPlanRequest,
    AdminCoastSpot,
    AdminCoastSpotPage,
    AdminSpot,
    AdminSpotPage,
    AdminUser,
    AdminUserPage,
    AdminUserPatch,
    CoastSpotCreate,
    CoastSpotPatch,
    SpotCreate,
    SpotPatch,
    User,
)
from services.admin_ai import GEMINI_KEY_PATTERN, plan_admin_actions
from services.paging import cut_page

router = APIRouter(prefix="/admin", tags=["관리자"], dependencies=[Depends(get_admin_user)])


# ---------------------------------------------------------------- 사용자


@router.get("/users", response_model=AdminUserPage)
def list_users(
    q: str | None = Query(default=None, max_length=50, description="이메일 일부"),
    cursor: int | None = Query(default=None, ge=0),
    size: int = Query(default=20, ge=1, le=50),
    repo=Depends(get_repo),
):
    rows = repo.list_users(q=q, before_no=cursor, size=size + 1)
    items, next_cursor = cut_page(rows, size, lambda row: row["no"])
    return {"items": items, "next_cursor": next_cursor}


@router.patch("/users/{user_id}", response_model=AdminUser)
def set_suspended(
    user_id: uuid.UUID,
    body: AdminUserPatch,
    admin: User = Depends(get_admin_user),
    repo=Depends(get_repo),
):
    # 관리자가 자기 자신을 정지하면 풀어 줄 사람이 없을 수 있어 막습니다.
    if body.suspended and str(user_id) == admin.id:
        raise HTTPException(status_code=400, detail="자기 자신은 정지할 수 없습니다.")
    row = repo.set_suspended(str(user_id), body.suspended)
    if row is None:
        raise HTTPException(status_code=404, detail="사용자를 찾을 수 없습니다.")
    return row


# ---------------------------------------------------------------- 여행지


def check_choices(category: str | None, area: str | None, theme_tags: list[str] | None) -> None:
    """정해 둔 선택지(constants.py) 밖의 값이 들어오면 422. 화면의 필터와 어긋나지 않게 합니다."""
    if category is not None and category not in CATEGORIES:
        raise HTTPException(status_code=422, detail="분류는 정해 둔 목록에서만 고를 수 있습니다.")
    if area is not None and area not in AREAS:
        raise HTTPException(status_code=422, detail="지역은 정해 둔 목록에서만 고를 수 있습니다.")
    if theme_tags is not None and any(tag not in THEMES for tag in theme_tags):
        raise HTTPException(status_code=422, detail="테마는 정해 둔 목록에서만 고를 수 있습니다.")


@router.get("/spots", response_model=AdminSpotPage)
def list_spots(
    q: str | None = Query(default=None, max_length=50),
    hidden: bool | None = Query(default=None, description="true = 숨긴 곳만, false = 보이는 곳만"),
    cursor: int | None = Query(default=None, ge=0),
    size: int = Query(default=20, ge=1, le=50),
    repo=Depends(get_repo),
):
    rows, total = repo.list_spots(q=q, after_id=cursor, size=size + 1, include_hidden=True, hidden=hidden)
    items, next_cursor = cut_page(rows, size, lambda spot: spot["id"])
    return {"items": items, "next_cursor": next_cursor, "total": total}


@router.post("/spots", response_model=AdminSpot, status_code=201)
def add_spot(body: SpotCreate, repo=Depends(get_repo)):
    check_choices(body.category, body.area, body.theme_tags)
    row = body.model_dump()
    # 관리자가 손으로 넣은 곳은 source 를 admin 으로 적어 기존 데이터(sample · tourapi)와 구분합니다.
    row.update({"source": "admin", "source_id": uuid.uuid4().hex})
    return repo.add_spot(row)


@router.patch("/spots/{spot_id}", response_model=AdminSpot)
def update_spot(spot_id: int, body: SpotPatch, repo=Depends(get_repo)):
    changes = body.model_dump(exclude_unset=True)  # 보낸 칸만 고칩니다
    if not changes:
        raise HTTPException(status_code=400, detail="고칠 내용이 없습니다.")
    if any(value is None for value in changes.values()):
        raise HTTPException(status_code=422, detail="빈 값(null)으로는 고칠 수 없습니다.")
    check_choices(changes.get("category"), changes.get("area"), changes.get("theme_tags"))
    for key in ("image_credit", "image_source_url"):
        if changes.get(key) == "":
            changes[key] = None
    row = repo.update_spot(spot_id, changes)
    if row is None:
        raise HTTPException(status_code=404, detail="관광지를 찾을 수 없습니다.")
    return row


# ---------------------------------------------------------------- 해안 명소 (꼬마 탐험대)


def check_coast_choices(region: str | None, kind: str | None) -> None:
    if region is not None and region not in REGIONS:
        raise HTTPException(status_code=422, detail="권역은 east · west · south · north 중에서 골라 주세요.")
    if kind is not None and kind not in KINDS:
        raise HTTPException(status_code=422, detail="종류는 beach · sight · port · island 중에서 골라 주세요.")


@router.get("/coast-spots", response_model=AdminCoastSpotPage)
def list_coast_spots(
    q: str | None = Query(default=None, max_length=50),
    region: str | None = None,
    kind: str | None = None,
    hidden: bool | None = Query(default=None, description="true = 숨긴 곳만, false = 보이는 곳만"),
    cursor: str | None = Query(default=None, max_length=20),
    size: int = Query(default=20, ge=1, le=50),
    repo=Depends(get_repo),
):
    check_coast_choices(region, kind)
    rows, total = repo.list_coast_spots(
        q=q, region=region, kind=kind, after_id=cursor, size=size + 1, include_hidden=True, hidden=hidden
    )
    items, next_cursor = cut_page(rows, size, lambda spot: spot["id"])
    return {"items": items, "next_cursor": next_cursor, "total": total}


@router.post("/coast-spots", response_model=AdminCoastSpot, status_code=201)
def add_coast_spot(body: CoastSpotCreate, repo=Depends(get_repo)):
    check_coast_choices(body.region, body.kind)
    row = body.model_dump()
    row["id"] = repo.next_coast_spot_id()
    row["hidden"] = False
    for key in ("caution", "official_url"):
        if row.get(key) == "":
            row[key] = None
    return repo.add_coast_spot(row)


@router.patch("/coast-spots/{spot_id}", response_model=AdminCoastSpot)
def update_coast_spot(spot_id: str, body: CoastSpotPatch, repo=Depends(get_repo)):
    changes = body.model_dump(exclude_unset=True)
    if not changes:
        raise HTTPException(status_code=400, detail="고칠 내용이 없습니다.")
    if any(value is None for value in changes.values()):
        raise HTTPException(status_code=422, detail="빈 값(null)으로는 고칠 수 없습니다.")
    check_coast_choices(changes.get("region"), changes.get("kind"))
    for key in ("caution", "official_url"):
        if changes.get(key) == "":
            changes[key] = None
    row = repo.update_coast_spot(spot_id, changes)
    if row is None:
        raise HTTPException(status_code=404, detail="해안 명소를 찾을 수 없습니다.")
    return row


# ---------------------------------------------------------------- 관리자 AI 비서


@router.post("/ai/plan", response_model=AdminAiPlanReply)
def ai_plan(
    body: AdminAiPlanRequest,
    x_gemini_key: str | None = Header(default=None, alias="X-Gemini-Key"),
    repo=Depends(get_repo),
    ask_json=Depends(get_admin_ai_asker),
):
    """관리자 자연어 명령 → Gemini 로 추가 · 수정 · 숨김 초안을 만듭니다(실제 DB 반영은 관리자가 확인 후 호출)."""
    key = (x_gemini_key or "").strip()
    if key and not GEMINI_KEY_PATTERN.fullmatch(key):
        raise HTTPException(status_code=422, detail="Gemini 키 형식이 올바르지 않습니다.")
    effective_key = key or settings.gemini_api_key
    asker = (lambda system, prompt: ask_json(system, prompt, effective_key)) if effective_key else None

    coast_spots, _ = repo.list_coast_spots(include_hidden=True, size=50)
    spots, _ = repo.list_spots(include_hidden=True, size=50)
    return plan_admin_actions(body.instruction, body.target, coast_spots, spots, asker)
