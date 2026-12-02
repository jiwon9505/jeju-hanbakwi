"""꼬마 탐험대 일정 짜기 주소. 누구나 쓸 수 있습니다. 계산은 services/kid_trip.py 가 합니다."""

from fastapi import APIRouter, Depends, HTTPException

from repo import get_repo
from schemas import KidTripPlan, KidTripRequest
from services.kid_trip import plan_kid_trip

router = APIRouter(tags=["꼬마 탐험대 일정"])


@router.post("/kid-trip/plan", response_model=KidTripPlan)
def plan(body: KidTripRequest, repo=Depends(get_repo)):
    try:
        spots, _ = repo.list_coast_spots()
    except Exception as exc:  # DB 가 꺼져 있어도 화면이 알아들을 수 있게 503 으로
        raise HTTPException(status_code=503, detail="해안 명소를 불러오지 못했어요.") from exc
    return plan_kid_trip(spots, body.message, body.days, body.companions, body.start_date)
