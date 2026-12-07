"""해안 명소 22곳의 주소를 한국관광공사 TourAPI 에서 찾아 supabase/coast_spots.json 에 적습니다.

자료: 공공데이터포털 '한국관광공사_국문 관광정보 서비스_GW' (KorService2, 키워드 검색)
준비: data.go.kr 에서 활용신청한 인증키를 api/.env 의 TOUR_API_KEY 에 넣습니다. (키는 화면 · 로그에 찍지 않습니다)
실행 (api 폴더에서):  python -m tools.fetch_coast_address
그다음:               python -m tools.build_coast_seed   → seed_coast_spots.sql 을 DB 에 다시 넣기

지어내지 않기:
- 이름이 같고(공백 무시) 우리 좌표에서 3km 안에 있는 검색 결과 하나만 씁니다. 못 찾으면 주소를 비워 둡니다.
- 운영시간 · 요금 · 쉬는 날은 이 도구가 채우지 않습니다(TourAPI 의 글이 자유 형식이라 사람이 확인해야 함).
- 그래서 '확인됨'은 운영시간 · 요금이 없는 해변 · 포구의 주소를 찾았을 때만 붙입니다. 명소 · 섬은 계속 '검증 필요'.
"""

import json
import math
import sys
from datetime import date
from pathlib import Path

import httpx
from dotenv import dotenv_values

API = Path(__file__).resolve().parents[1]
JSON = API.parent / "supabase" / "coast_spots.json"
URL = "https://apis.data.go.kr/B551011/KorService2/searchKeyword2"
SOURCE = "한국관광공사 TourAPI (국문 관광정보)"
MAX_KM = 3.0
OPEN_KINDS = {"beach", "port"}  # 운영시간 · 요금이 없는 곳


def km_between(lat1, lng1, lat2, lng2) -> float:
    """두 좌표 사이 거리(km). 지구를 공으로 보는 하버사인 공식"""
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = p2 - p1, math.radians(lng2 - lng1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


def pick_match(spot: dict, items: list[dict]) -> dict | None:
    """검색 결과 중 같은 곳 하나 → 없으면 None. 이름(공백 무시)이 같고 가까운 것 중 가장 가까운 것."""
    name = spot["name"].replace(" ", "")
    best, best_km = None, MAX_KM
    for item in items:
        if item.get("title", "").replace(" ", "") != name or not item.get("addr1"):
            continue
        try:
            km = km_between(spot["lat"], spot["lng"], float(item["mapy"]), float(item["mapx"]))
        except (KeyError, TypeError, ValueError):
            continue
        if km <= best_km:
            best, best_km = item, km
    return best


def apply_match(spot: dict, item: dict | None, today: str) -> dict:
    """찾은 결과를 명소에 적습니다. 못 찾으면 그대로(주소 null · 검증 필요) 둡니다. → 새 dict"""
    if item is None:
        return dict(spot)
    address = " ".join(part for part in (item.get("addr1", "").strip(), item.get("addr2", "").strip()) if part)
    status = "확인됨" if spot["kind"] in OPEN_KINDS else "검증 필요"
    return dict(spot, address=address, info_source=SOURCE, info_checked_at=today, info_status=status)


def search(key: str, keyword: str) -> list[dict]:
    res = httpx.get(URL, params={"serviceKey": key, "MobileOS": "ETC", "MobileApp": "kkoma", "_type": "json",
                                 "numOfRows": 20, "pageNo": 1, "keyword": keyword}, timeout=30)
    res.raise_for_status()
    items = ((res.json().get("response") or {}).get("body") or {}).get("items") or {}
    found = items.get("item") if isinstance(items, dict) else None
    return found if isinstance(found, list) else ([found] if found else [])


def main():
    key = (dotenv_values(API / ".env").get("TOUR_API_KEY") or "").strip()
    if not key:
        sys.exit("api/.env 에 TOUR_API_KEY 가 없습니다. 주소는 비워 둔 채(검증 필요) 그대로 둡니다.")
    spots = json.loads(JSON.read_text(encoding="utf-8"))
    today = date.today().isoformat()
    updated = []
    for spot in spots:
        item = pick_match(spot, search(key, spot["name"]))
        updated.append(apply_match(spot, item, today))
        print(f"{spot['id']} {spot['name']}: {'찾음' if item else '못 찾음'}")
    JSON.write_text(json.dumps(updated, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
