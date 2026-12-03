"""꼬마 탐험대 일정 짜기 (규칙 방식). 화면의 '바당이 플래너'가 부르는 /kid-trip/plan 의 '일'입니다.

DB 를 직접 만지지 않고, 주소(routers/kid_trip.py)가 repo 에서 받아 온 해안 명소 목록을 넘겨받아 계산만 합니다.
그래서 가짜 목록으로 화면 · DB 없이 테스트할 수 있습니다(tests/test_kid_trip.py).

규칙을 고르는 이유
  - 하루는 한 권역만: 아이와 다닐 땐 차 안에 오래 있는 게 가장 힘들어서.
  - 하루 두 곳(오전 · 오후): 점심 · 낮잠 · 간식 시간을 넉넉히 남기려고.
  - 같은 날엔 해변과 다른 종류를 섞기: 물놀이만 두 번이면 옷 갈아입기가 힘들어서.
AI 가 아니라서 지어낸 장소가 나올 일이 없고, 같은 요청엔 늘 같은 답이 나옵니다.
"""

import math
from datetime import date, timedelta

from constants import REGIONS

# 섬을 시계 방향으로 돌아요(북 → 동 → 남 → 서). 첫날 권역에서 시작해 다음 날은 그다음 권역.
RING = ["north", "east", "south", "west"]

# 계단 · 가파른 길 · 울퉁불퉁한 바위길이 많은 곳 — 아기(유모차) · 할머니 할아버지와 갈 땐 빼요.
HARD_WALK = {"C006", "C009", "C019", "C021", "C022"}

# 글에서 권역을 알아듣는 말. 동네 이름도 그 권역으로 봐요.
REGION_WORDS = {
    "north": ["북쪽", "제주시", "공항", "이호", "도두", "용두암", "함덕"],
    "east": ["동쪽", "성산", "구좌", "월정", "표선", "우도", "섭지"],
    "south": ["남쪽", "서귀포", "중문", "안덕", "쇠소깍"],
    "west": ["서쪽", "애월", "한림", "협재", "곽지", "모슬포", "대정", "한경"],
}
BEACH_WORDS = ["해수욕장", "해변", "물놀이", "모래", "수영"]
ISLAND_WORDS = ["배 타", "배타", "섬"]
EASY_WORDS = ["걷기 싫", "많이 걷지", "조금만 걷", "유모차", "힘들지 않", "편하게"]
EASY_COMPANIONS = {"baby", "grandparents"}
COLD_MONTHS = {11, 12, 1, 2, 3, 4}

# 그날 해안 명소 가까이 '어린이와 갈 만한 곳'(관광지 중 이 테마). 차로 15~20분 안쪽이면 같은 날 들르기 쉬워서 12km.
KID_THEMES = ("아이와", "체험")
NEARBY_KM = 12
NEARBY_MAX = 2

# 참고자료(트윈쉽스 R1) '챗봇 설정 3줄'을 규칙으로: 이런 질문엔 추측해서 답하지 않고 정해진 안내(표시)만 붙여요.
#   1) 운항 · 요금 · 결항 · 개방 → 공식 링크에서 확인  2) 안전 · 건강 · 법규 → 일반 정보만, 현장 안내 · 전문가 우선
#   3) 해녀 작업장 · 마을어장 · 보호구역 → 보기만, 들어가거나 채취하지 않기
ANSWER_WORDS = {
    "ask_official": ["배 떠", "배 뜨", "배떠", "배뜨", "운항", "결항", "요금", "가격", "얼마예요", "얼마에요", "얼마죠", "얼마인가", "입장료", "문 열", "개방", "운영 시간", "몇 시"],
    "safety_first": ["멀미", "다쳤", "다치", "아파", "아프", "응급", "병원", "벌금", "과태료", "불법", "법규", "법적", "위험해", "안전해"],
    "look_only": ["해녀 작업장", "작업장", "마을어장", "어장", "보호구역", "채취", "해루질", "전복 따", "소라 따", "잡아도", "주워 가"],
}


def _says(text: str, name: str) -> bool:
    """명소 이름을 말했나. '협재해수욕장'은 '협재', '월정리해변'은 '월정리'만 써도 알아들어요"""
    short = name.replace("해수욕장", "").replace("해변", "")
    return name in text or (short != name and len(short) >= 2 and short in text)


def read_message(message: str, spots: list[dict]) -> dict:
    """글에서 알아들은 것: 말한 명소 id, 권역, 해변 · 섬 먼저, 편한 길"""
    text = message or ""
    mentioned = [s["id"] for s in spots if _says(text, s["name"])]
    # 여러 권역 말이 나오면 글에서 먼저 나온 쪽('애월 숙소, 우도도 가고 싶어요' → 서쪽)
    hits = [(text.find(w), r) for r in RING for w in REGION_WORDS[r] if w in text]
    region = min(hits)[1] if hits else None
    return {
        "mentioned": mentioned,
        "region": region,
        "beach": any(w in text for w in BEACH_WORDS),
        "island": any(w in text for w in ISLAND_WORDS),
        "easy": any(w in text for w in EASY_WORDS),
    }


def _rank(spot: dict, wish: dict) -> tuple:
    """작을수록 먼저. 말한 곳 → 바라는 종류 → 섬은 뒤로(배 시간에 하루가 묶여서, 바랄 때만) → id 순"""
    want_kind = spot["kind"] == "beach" and wish["beach"] or spot["kind"] == "island" and wish["island"]
    unasked_island = spot["kind"] == "island" and not wish["island"]
    return (spot["id"] not in wish["mentioned"], not want_kind, unasked_island, spot["id"])


def _pick_two(pool: list[dict], wish: dict) -> list[dict]:
    """한 권역에서 두 곳. 첫 곳이 해변이면 둘째는 해변이 아닌 곳을 먼저(물놀이 두 번 피하기)"""
    ordered = sorted(pool, key=lambda s: _rank(s, wish))
    if not ordered:
        return []
    first = ordered[0]
    rest = ordered[1:]
    if first["kind"] == "beach":
        rest = sorted(rest, key=lambda s: (s["id"] not in wish["mentioned"], s["kind"] == "beach", _rank(s, wish)))
    return [first] + rest[:1]


def _km(a: dict, b: dict) -> float:
    """두 곳 사이 곧은 거리(km). 제주 안에서는 이 정도 계산이면 충분해요."""
    lat1, lng1, lat2, lng2 = map(math.radians, (a["lat"], a["lng"], b["lat"], b["lng"]))
    h = math.sin((lat2 - lat1) / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin((lng2 - lng1) / 2) ** 2
    return 6371 * 2 * math.asin(math.sqrt(h))


def _has_place(s: dict) -> bool:
    return s.get("lat") is not None and s.get("lng") is not None


def nearby_kid_places(day_spots: list[dict], places: list[dict]) -> list[dict]:
    """그날 간 해안 명소 가까이(NEARBY_KM 안) 어린이와 갈 만한 곳, 가까운 순서로 NEARBY_MAX 곳. DB 에 있는 관광지만."""
    here = [s for s in day_spots if _has_place(s)]
    names = {s["name"] for s in day_spots}
    found = []
    for p in places:
        if not _has_place(p) or p["title"] in names or not set(KID_THEMES) & set(p.get("theme_tags") or []):
            continue
        km = min((_km(s, p) for s in here), default=None)
        if km is not None and km <= NEARBY_KM:
            found.append({"spot_id": p["id"], "title": p["title"], "category": p.get("category", ""),
                          "indoor": bool(p.get("indoor")), "km": round(km, 1)})
    return sorted(found, key=lambda f: (f["km"], f["spot_id"]))[:NEARBY_MAX]


def plan_kid_trip(spots: list[dict], message: str = "", days: int = 2, companions: str | None = None,
                  start_date: date | None = None, kid_places: list[dict] | None = None) -> dict:
    wish = read_message(message, spots)
    easy = wish["easy"] or companions in EASY_COMPANIONS
    usable = [s for s in spots if s.get("region") in REGIONS]
    if easy:
        # 말한 곳은 계단이 많아도 넣어요(가고 싶다고 했으니까). 나머지만 빼요.
        usable = [s for s in usable if s["id"] not in HARD_WALK or s["id"] in wish["mentioned"]]

    # 첫날 권역: 글에서 말한 권역 → 말한 명소의 권역 → 북쪽(공항이 있는 곳)
    first_mention = next((s for s in usable if s["id"] in wish["mentioned"]), None)
    start = wish["region"] or (first_mention["region"] if first_mention else "north")
    ring = RING[RING.index(start):] + RING[: RING.index(start)]
    # 말한 명소가 있는 권역은 앞쪽 날로 당겨요(다 넣을 수 있게)
    mention_regions = [r for r in ring if any(s["region"] == r and s["id"] in wish["mentioned"] for s in usable)]
    order = [start] + [r for r in mention_regions if r != start] + [r for r in ring if r != start and r not in mention_regions]

    used: set[str] = set()
    out_days = []
    for i in range(days):
        region = order[i % len(order)]
        pool = [s for s in usable if s["region"] == region and s["id"] not in used]
        picks = _pick_two(pool, wish)
        used.update(s["id"] for s in picks)
        out_days.append({
            "day": i + 1,
            "date": (start_date + timedelta(days=i)).isoformat() if start_date else None,
            "region": region,
            "items": [
                {"slot": slot, "spot_id": s["id"], "name": s["name"], "kind": s["kind"], "region": s["region"],
                 "kid_tip": s.get("kid_tip", "")}
                for slot, s in zip(["morning", "afternoon"], picks)
            ],
            "nearby": nearby_kid_places(picks, kid_places or []),
        })

    chosen = [it for d in out_days for it in d["items"]]
    notes = []
    if easy:
        notes.append("easy_walk")
    if any(it["kind"] == "island" for it in chosen):
        notes.append("boat")
    if start_date and start_date.month in COLD_MONTHS and any(it["kind"] == "beach" for it in chosen):
        notes.append("cold_sea")
    if any(m not in used for m in wish["mentioned"]):
        notes.append("missing")
    text = message or ""
    notes += [note for note, words in ANSWER_WORDS.items() if any(w in text for w in words)]
    names = {s["id"]: s["name"] for s in spots}
    return {"days": out_days, "notes": notes, "mentioned": [names[m] for m in wish["mentioned"]]}
