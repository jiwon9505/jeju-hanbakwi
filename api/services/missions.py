"""탐험 미션 고르기. 주소(routers/missions.py)는 받아 넘기기만 하고, 순서 정하기는 여기서 합니다."""

from constants import AGES


def _order(mission: dict) -> tuple:
    """명소 → 나이대(유아 → 저학년 → 고학년) → 같은 명소 · 나이대 안의 순서"""
    return (mission["spot_id"], AGES.index(mission["age"]), mission.get("sort_order", 0), mission["id"])


def list_missions(repo, spot_id: str | None = None, age: str | None = None) -> dict:
    """명소 · 나이대로 거른 미션 목록 → {items, total}"""
    items = sorted(repo.list_missions(spot_id=spot_id, age=age), key=_order)
    return {"items": items, "total": len(items)}
