"""오늘의 바다 신호등 주소. 받아서 services 로 넘기고 돌려주기만 합니다."""

from fastapi import APIRouter, Query

from constants import REGIONS
from schemas import SeaConditions
from services.sea_conditions import get_conditions

router = APIRouter(tags=["바다 신호등"])


@router.get("/sea-conditions", response_model=SeaConditions)
def sea_conditions(region: str | None = Query(default=None, pattern=f"^({'|'.join(REGIONS)})$")):
    return get_conditions(region)
