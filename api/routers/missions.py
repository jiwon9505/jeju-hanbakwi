"""탐험 미션 주소: 명소 · 나이대로 거르기. 누구나 볼 수 있습니다. 받아서 services 로 넘기고 돌려주기만 합니다."""

from fastapi import APIRouter, Depends, Query

from constants import AGES
from repo import get_repo
from schemas import MissionList
from services.missions import list_missions

router = APIRouter(tags=["탐험 미션"])


@router.get("/missions", response_model=MissionList)
def get_missions(
    spot_id: str | None = Query(default=None, max_length=20),
    age: str | None = Query(default=None, pattern=f"^({'|'.join(AGES)})$"),
    repo=Depends(get_repo),
):
    return list_missions(repo, spot_id=spot_id, age=age)
