"""꼬마 탐험대 일정 짜기 주소. 누구나 쓸 수 있습니다. 계산은 services/kid_trip.py 가 합니다."""

import logging

from fastapi import APIRouter, Depends, HTTPException

from repo import get_repo
from schemas import KidTripPlan, KidTripRequest
from services.kid_trip import KID_THEMES, plan_kid_trip, sea_levels_for_today
from services.sea_conditions import get_conditions

log = logging.getLogger(__name__)

router = APIRouter(tags=["꼬마 탐험대 일정"])


@router.post("/kid-trip/plan", response_model=KidTripPlan)
def plan(body: KidTripRequest, repo=Depends(get_repo)):
    try:
        spots, _ = repo.list_coast_spots()
    except Exception as exc:  # DB 가 꺼져 있어도 화면이 알아들을 수 있게 503 으로
        raise HTTPException(status_code=503, detail="해안 명소를 불러오지 못했어요.") from exc
    try:
        kid_places = repo.list_kid_spots(KID_THEMES)
    except Exception as exc:  # 가까운 곳은 덤이라, 못 불러와도 일정은 그대로 돌려줘요
        log.warning("어린이 갈 곳 불러오기 실패: %s", type(exc).__name__)
        kid_places = []
    # 여행 날 중 오늘이 있으면 바다 신호등을 봐요(빨강 → 비 오는 날 코스, 정보 없음 → 공식 정보 확인 알림)
    sea_levels = sea_levels_for_today(body.start_date, body.days, get_conditions)
    indoor = []
    if body.rainy or (sea_levels and "red" in sea_levels.values()):
        try:
            indoor = repo.list_indoor_spots()
        except Exception as exc:  # 실내 코스도 덤 — 못 불러오면 빈 코스(no_indoor 알림)
            log.warning("실내 관광지 불러오기 실패: %s", type(exc).__name__)
    return plan_kid_trip(spots, body.message, body.days, body.companions, body.start_date, kid_places,
                         rainy=body.rainy, indoor_places=indoor, sea_levels=sea_levels)
