"""마을어장 생물 조사 요약 주소: 분류·권역·계절로 거르기. 누구나 볼 수 있습니다."""

from fastapi import APIRouter, Depends, Query

from constants import REGIONS, SEASONS, TAXA
from repo import get_repo
from schemas import SeaLifeList

router = APIRouter(tags=["마을어장 생물"])


def _one_of(choices: list[str]) -> str:
    """선택지에 없는 값은 FastAPI 가 422 로 막게 하는 정규식"""
    return f"^({'|'.join(choices)})$"


@router.get("/sea-life", response_model=SeaLifeList)
def list_sea_life(
    taxon: str | None = Query(default=None, pattern=_one_of(TAXA)),
    region: str | None = Query(default=None, pattern=_one_of(REGIONS)),
    season: str | None = Query(default=None, pattern=_one_of(SEASONS)),
    repo=Depends(get_repo),
):
    items, total = repo.list_sea_life(taxon=taxon, region=region, season=season)
    return {"items": items, "total": total}
