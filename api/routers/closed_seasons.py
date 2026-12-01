"""금어기(포획·채취 금지 기간) 주소: 바닷속 친구 달력의 퀴즈가 씁니다. 누구나 볼 수 있습니다."""

from fastapi import APIRouter, Query

from closed_seasons import GROUPS, LAW_NAME, LAW_URL, list_closed_seasons
from schemas import ClosedSeasonList

router = APIRouter(tags=["금어기"])


@router.get("/closed-seasons", response_model=ClosedSeasonList)
def get_closed_seasons(group: str | None = Query(default=None, pattern=f"^({'|'.join(GROUPS)})$")):
    items = list_closed_seasons(group)
    return {"items": items, "total": len(items), "law": LAW_NAME, "source_url": LAW_URL}
