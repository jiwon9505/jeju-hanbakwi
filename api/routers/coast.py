"""꼬마 탐험대 해안 명소 주소: 목록(검색 · 권역 · 종류 · 커서 페이징), 상세. 누구나 볼 수 있습니다."""

from fastapi import APIRouter, Depends, HTTPException, Query

from constants import KINDS, REGIONS
from repo import get_repo
from schemas import CoastSpot, CoastSpotList
from services.paging import cut_page

router = APIRouter(tags=["해안 명소"])

# 목록에 없는 값은 FastAPI 가 알아서 422 로 막도록 정규식으로 적습니다. (선택지는 constants.py 한 곳에서)
REGION_PATTERN = f"^({'|'.join(REGIONS)})$"
KIND_PATTERN = f"^({'|'.join(KINDS)})$"


@router.get("/coast-spots", response_model=CoastSpotList)
def list_coast_spots(
    q: str | None = Query(default=None, max_length=50),
    region: str | None = Query(default=None, pattern=REGION_PATTERN),
    kind: str | None = Query(default=None, pattern=KIND_PATTERN),
    cursor: str | None = Query(default=None, max_length=20, description="앞 응답의 next_cursor. 없으면 처음부터"),
    size: int = Query(default=50, ge=1, le=50),
    repo=Depends(get_repo),
):
    rows, total = repo.list_coast_spots(q=q, region=region, kind=kind, after_id=cursor, size=size + 1)
    items, next_cursor = cut_page(rows, size, lambda spot: spot["id"])
    return {"items": items, "next_cursor": next_cursor, "total": total, "size": size}


@router.get("/coast-spots/{spot_id}", response_model=CoastSpot)
def get_coast_spot(spot_id: str, repo=Depends(get_repo)):
    spot = repo.get_coast_spot(spot_id)
    if spot is None:
        raise HTTPException(status_code=404, detail="해안 명소를 찾을 수 없습니다.")
    return spot
