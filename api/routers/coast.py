"""꼬마 탐험대 해안 명소 주소: 목록(권역·종류로 거르기), 상세. 누구나 볼 수 있습니다."""

from fastapi import APIRouter, Depends, HTTPException, Query

from constants import KINDS, REGIONS
from repo import get_repo
from schemas import CoastSpot, CoastSpotList

router = APIRouter(tags=["해안 명소"])

# 목록에 없는 값은 FastAPI 가 알아서 422 로 막도록 정규식으로 적습니다. (선택지는 constants.py 한 곳에서)
REGION_PATTERN = f"^({'|'.join(REGIONS)})$"
KIND_PATTERN = f"^({'|'.join(KINDS)})$"


@router.get("/coast-spots", response_model=CoastSpotList)
def list_coast_spots(
    region: str | None = Query(default=None, pattern=REGION_PATTERN),
    kind: str | None = Query(default=None, pattern=KIND_PATTERN),
    repo=Depends(get_repo),
):
    items, total = repo.list_coast_spots(region=region, kind=kind)
    return {"items": items, "total": total}


@router.get("/coast-spots/{spot_id}", response_model=CoastSpot)
def get_coast_spot(spot_id: str, repo=Depends(get_repo)):
    spot = repo.get_coast_spot(spot_id)
    if spot is None:
        raise HTTPException(status_code=404, detail="해안 명소를 찾을 수 없습니다.")
    return spot
