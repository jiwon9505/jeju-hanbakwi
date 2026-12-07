"""꼬마 탐험대 일정 짜기 (규칙 방식). 화면의 '바당이 플래너'가 부르는 /kid-trip/plan 의 '일'입니다.

DB 를 직접 만지지 않고, 주소(routers/kid_trip.py)가 repo 에서 받아 온 해안 명소 목록을 넘겨받아 계산만 합니다.
그래서 가짜 목록으로 화면 · DB 없이 테스트할 수 있습니다(tests/test_kid_trip.py).

규칙을 고르는 이유
  - 하루는 한 권역만: 아이와 다닐 땐 차 안에 오래 있는 게 가장 힘들어서.
  - 하루 두 곳(오전 · 오후): 점심 · 낮잠 · 간식 시간을 넉넉히 남기려고.
  - 같은 날엔 해변과 다른 종류를 섞기: 물놀이만 두 번이면 옷 갈아입기가 힘들어서.
  - 하루 안 순서는 가까운 차례: 전날 마지막 곳에서 가까운 곳부터 돌아요(차 타는 시간 줄이기).
  - 유치원생은 하루 1~2곳에 쉬는 시간: 낮잠 · 간식 때문에 많이 돌면 힘들어서. (예전 화면이 보내는 아기 baby 는 1곳)
AI 가 아니라서 지어낸 장소가 나올 일이 없고, 같은 요청엔 늘 같은 답이 나옵니다.
이동 시간은 곧은 거리로 어림한 값이라 늘 approx(어림)로 표시하고, 길찾기는 화면이 지도 앱으로 넘깁니다.
"""

import math
from datetime import date, datetime, timedelta, timezone

from constants import REGIONS
from kid_food import KID_FOOD_PLACES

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

# 이동 어림 — 값은 여기 한 곳에만. 곧은 거리 × 도로 계수 = 도로 거리, 평균 속도로 나눠 분으로.
# 제주 해안 도로는 굽고 신호가 있어 곧은 거리보다 40% 길고, 시내 · 해안 도로를 섞으면 시속 35km 쯤으로 봐요.
ROAD_FACTOR = 1.4
AVG_KMH = 35
MINUTE_STEP = 5            # '약 25분'처럼 5분 단위로(어림이라 1분 단위는 거짓 정확함이 돼요)

# 유치원생: 하루 1~2곳(두 곳 사이가 이 분보다 멀면 1곳). 예전 값 아기(baby)는 1곳 — 지금 화면은 baby 를 보내지 않아요.
LITTLE_KIDS = {"baby", "preschool"}
LITTLE_MAX_MINUTES = 30

# 점심: 오전 · 오후 사이 허니팁 식당 최대 2곳(같은 식당은 하루만)
LUNCH_MAX = 2

# 비 오는 날 코스: DB 관광지 중 실내(indoor=true)만, 그날 명소에서 곧은 거리 20km(어림 약 50분) 안, 가까운 순서로 2곳
RAINY_KM = 20
RAINY_MAX = 2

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


def travel(a: dict, b: dict) -> dict | None:
    """a → b 이동 어림. 좌표가 없으면 None(지어내지 않음). approx 는 늘 True — 화면이 '(어림)'을 붙여요."""
    if not (_has_place(a) and _has_place(b)):
        return None
    km = _km(a, b)
    road_km = km * ROAD_FACTOR
    minutes = max(MINUTE_STEP, round(road_km / AVG_KMH * 60 / MINUTE_STEP) * MINUTE_STEP)
    return {"km": round(km, 1), "road_km": round(road_km, 1), "minutes": minutes, "approx": True}


def order_nearest(picks: list[dict], start: dict | None = None) -> list[dict]:
    """가까운 차례로 줄 세우기. start(전날 마지막 곳)가 있으면 거기서 가장 가까운 곳부터, 없으면 첫 곳은 그대로.
    좌표가 없는 곳이 섞이면 원래 순서를 지켜요."""
    if len(picks) < 2 or not all(_has_place(p) for p in picks):
        return list(picks)
    rest = list(picks)
    if start is not None and _has_place(start):
        here = min(rest, key=lambda p: (_km(start, p), p["id"]))
    else:
        here = rest[0]
    out = [here]
    rest.remove(here)
    while rest:
        here = min(rest, key=lambda p: (_km(here, p), p["id"]))
        out.append(here)
        rest.remove(here)
    return out


def _town_words(day_spots: list[dict]) -> set[str]:
    """그날 명소의 동네 이름 조각. '서귀포시 성산읍' → 성산, '함덕해수욕장' → 함덕, '모슬포항' → 모슬포, '중문색달' → 중문"""
    words = set()
    for s in day_spots:
        last = (s.get("area") or "").split(" ")[-1]
        for tail in ("읍", "면", "동"):
            if last.endswith(tail) and len(last) > 2:
                last = last[: -len(tail)].rstrip("일이삼")
                break
        if len(last) >= 2 and not last.endswith("시"):
            words.add(last)
        name = s.get("name") or ""
        for tail in ("해수욕장", "해변", "항"):
            if name.endswith(tail):
                name = name[: -len(tail)]
                break
        if len(name) >= 2:
            words.add(name)
        if len(name) >= 4:              # '중문색달' → 중문, '이호테우' → 이호 (붙여 쓴 동네 이름 앞 두 글자)
            words.add(name[:2])
    return words


def lunch_places(day_spots: list[dict], region: str, used: set[str], foods: list[dict] = KID_FOOD_PLACES) -> list[dict]:
    """그날 권역의 허니팁 식당 최대 LUNCH_MAX 곳. 동네 이름이 겹치는 곳(match=town) 먼저, 나머지는 목록 순서.
    좌표가 없어 거리 대신 '같은 동네 · 같은 권역'으로만 골라요."""
    words = _town_words(day_spots)
    found = []
    for i, f in enumerate(foods):
        if f["region"] != region or f["name"] in used:
            continue
        hit = any(w in f["area"] or w in f["query"] for w in words)
        found.append((not hit, i, f))
    found.sort(key=lambda x: (x[0], x[1]))
    return [{"name": f["name"], "dish": f["dish"], "query": f["query"], "area": f["area"],
             "match": "region" if far else "town"} for far, _, f in found[:LUNCH_MAX]]


def rainy_course(day_spots: list[dict], indoor_places: list[dict]) -> list[dict]:
    """비 · 위험한 날 대신 갈 실내 관광지. DB 의 indoor=true 관광지만, 그날 명소에서 RAINY_KM 안, 가까운 순서."""
    here = [s for s in day_spots if _has_place(s)]
    found = []
    for p in indoor_places:
        if not p.get("indoor") or not _has_place(p):
            continue
        near = min(here, key=lambda s: _km(s, p), default=None)
        if near is None or _km(near, p) > RAINY_KM:
            continue
        move = travel(near, p)
        found.append({"spot_id": p["id"], "title": p["title"], "category": p.get("category", ""),
                      "km": move["km"], "minutes": move["minutes"], "approx": True})
    return sorted(found, key=lambda f: (f["km"], f["spot_id"]))[:RAINY_MAX]


def today_kst() -> date:
    """제주(한국 시간) 오늘. 서버가 다른 시간대에 있어도 '오늘'이 어긋나지 않게"""
    return datetime.now(timezone(timedelta(hours=9))).date()


def sea_levels_for_today(start_date: date | None, days: int, get_conditions, today: date | None = None) -> dict | None:
    """여행 날 중 오늘이 있으면 권역별 바다 신호등 색({권역: 색}), 없으면 None.
    못 받아 오면 모든 권역을 unknown 으로 — '안전'으로 넘겨짚지 않아요."""
    today = today or today_kst()
    if start_date is None or not (start_date <= today < start_date + timedelta(days=days)):
        return None
    try:
        items = get_conditions()["items"]
    except Exception:  # 외부가 실패해도 일정은 나와야 해요
        items = []
    levels = {r: "unknown" for r in REGIONS}
    levels.update({i["region"]: i["level"] for i in items if i.get("region") in REGIONS})
    return levels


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


def _fit_little(picks: list[dict], companions: str | None, wish: dict) -> list[dict]:
    """아기는 1곳, 유치원생은 두 곳 사이가 LITTLE_MAX_MINUTES 보다 멀면 1곳(더 먼저 고른 곳을 남겨요)"""
    if companions not in LITTLE_KIDS or len(picks) < 2:
        return picks
    move = travel(picks[0], picks[1])
    if companions == "preschool" and (move is None or move["minutes"] <= LITTLE_MAX_MINUTES):
        return picks
    return [min(picks, key=lambda s: _rank(s, wish))]


def plan_kid_trip(spots: list[dict], message: str = "", days: int = 2, companions: str | None = None,
                  start_date: date | None = None, kid_places: list[dict] | None = None,
                  rainy: bool = False, indoor_places: list[dict] | None = None,
                  sea_levels: dict | None = None) -> dict:
    """sea_levels: 여행 날 중 오늘이 있을 때만 {권역: 바다 신호등 색}(sea_levels_for_today). 없으면 None."""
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

    today = today_kst()
    used: set[str] = set()
    used_food: set[str] = set()
    sea_notes: set[str] = set()
    out_days = []
    last = None                                   # 전날 마지막 곳 — 다음 날 첫 곳을 여기서 가까운 곳으로
    for i in range(days):
        region = order[i % len(order)]
        day_date = start_date + timedelta(days=i) if start_date else None
        pool = [s for s in usable if s["region"] == region and s["id"] not in used]
        picks = order_nearest(_fit_little(_pick_two(pool, wish), companions, wish), last)
        used.update(s["id"] for s in picks)
        last = picks[-1] if picks else last
        items = []
        for slot, s, prev in zip(["morning", "afternoon"], picks, [None] + picks):
            items.append({"slot": slot, "spot_id": s["id"], "name": s["name"], "kind": s["kind"], "region": s["region"],
                          "kid_tip": s.get("kid_tip", ""), "travel": travel(prev, s) if prev else None})
        lunch = lunch_places(picks, region, used_food) if picks else []
        used_food.update(f["name"] for f in lunch)

        # 오늘이면 바다 신호등: 빨강은 비 오는 날 코스를, 정보 없음은 '공식 정보 확인' 알림을(안전으로 넘겨짚지 않음)
        sea_level = sea_levels.get(region, "unknown") if sea_levels is not None and day_date == today else None
        if sea_level == "red":
            sea_notes.add("sea_red")
        elif sea_level == "unknown":
            sea_notes.add("sea_unknown")
        need_rainy = rainy or sea_level == "red"
        out_days.append({
            "day": i + 1,
            "date": day_date.isoformat() if day_date else None,
            "region": region,
            "items": items,
            "lunch": lunch,
            "nearby": nearby_kid_places(picks, kid_places or []),
            "sea_level": sea_level,
            "rainy_course": rainy_course(picks, indoor_places or []) if need_rainy else None,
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
    if companions in LITTLE_KIDS:
        notes.append("rest")
    notes += [n for n in ("sea_red", "sea_unknown") if n in sea_notes]
    if any(d["rainy_course"] == [] for d in out_days):
        notes.append("no_indoor")
    text = message or ""
    notes += [note for note, words in ANSWER_WORDS.items() if any(w in text for w in words)]
    names = {s["id"]: s["name"] for s in spots}
    return {"days": out_days, "notes": notes, "mentioned": [names[m] for m in wish["mentioned"]]}
