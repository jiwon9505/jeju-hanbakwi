"""관광지 주소: 선택지, 목록(검색·필터·커서 페이징), 상세. 누구나 볼 수 있습니다."""

from fastapi import APIRouter, Depends, HTTPException, Query

from constants import AREAS, CATEGORIES, KINDS, REGIONS, THEMES
from repo import get_repo
from schemas import Meta, Spot, SpotList
from services.paging import cut_page

router = APIRouter(tags=["관광지"])


@router.get("/meta", response_model=Meta)
def meta():
    return {"themes": THEMES, "areas": AREAS, "categories": CATEGORIES, "regions": REGIONS, "kinds": KINDS}


@router.get("/spots", response_model=SpotList)
def list_spots(
    q: str | None = Query(default=None, max_length=50),
    theme: str | None = None,
    area: str | None = None,
    category: str | None = None,
    indoor: bool | None = None,
    cursor: int | None = Query(default=None, ge=0, description="앞 응답의 next_cursor. 없으면 처음부터"),
    size: int = Query(default=20, ge=1, le=50),
    repo=Depends(get_repo),
):
    # 하나 더 가져와서 "뒤에 더 있는지"를 봅니다. (services/paging.py)
    rows, total = repo.list_spots(
        q=q, theme=theme, area=area, category=category, indoor=indoor, after_id=cursor, size=size + 1
    )
    items, next_cursor = cut_page(rows, size, lambda spot: spot["id"])
    return {"items": items, "next_cursor": next_cursor, "total": total, "size": size}


@router.get("/spots/{spot_id}", response_model=Spot)
def get_spot(spot_id: int, repo=Depends(get_repo)):
    spot = repo.get_spot(spot_id)
    if spot is None:
        raise HTTPException(status_code=404, detail="관광지를 찾을 수 없습니다.")
    return spot
