"""꼬마 탐험대 일정 짜기(services/kid_trip.py)와 주소(/kid-trip/plan). 실제 22곳과 같은 id · 이름 · 권역으로 확인합니다."""

from datetime import date

from services.kid_trip import HARD_WALK, plan_kid_trip, read_message


def coast(spot_id, name, kind, region):
    return {"id": spot_id, "name": name, "kind": kind, "region": region, "kid_tip": f"{name} 팁"}


SPOTS = [
    coast("C001", "이호테우해수욕장", "beach", "north"), coast("C002", "용두암", "sight", "north"),
    coast("C003", "함덕해수욕장", "beach", "north"), coast("C004", "월정리해변", "beach", "east"),
    coast("C005", "우도", "island", "east"), coast("C006", "성산일출봉", "sight", "east"),
    coast("C007", "섭지코지", "sight", "east"), coast("C008", "표선해수욕장", "beach", "east"),
    coast("C009", "용머리해안", "sight", "south"), coast("C010", "중문색달해수욕장", "beach", "south"),
    coast("C011", "대포 주상절리대", "sight", "south"), coast("C012", "외돌개", "sight", "south"),
    coast("C013", "정방폭포", "sight", "south"), coast("C014", "쇠소깍", "sight", "south"),
    coast("C015", "한담해안산책로", "sight", "west"), coast("C016", "곽지해수욕장", "beach", "west"),
    coast("C017", "협재해수욕장", "beach", "west"), coast("C018", "모슬포항", "port", "west"),
    coast("C019", "송악산 둘레길", "sight", "west"), coast("C020", "마라도", "island", "west"),
    coast("C021", "도두봉", "sight", "north"), coast("C022", "수월봉", "sight", "west"),
]


def ids(plan):
    return [it["spot_id"] for d in plan["days"] for it in d["items"]]


def test_read_message_understands_names_regions_and_wishes():
    wish = read_message("애월 숙소예요. 협재랑 우도 가고 싶고 물놀이 좋아해요, 많이 걷지 않게", SPOTS)
    assert wish["mentioned"] == ["C005", "C017"]
    assert wish["region"] == "west" and wish["beach"] and wish["easy"]
    assert read_message("", SPOTS) == {"mentioned": [], "region": None, "beach": False, "island": False, "easy": False}


def test_one_region_per_day_two_spots_no_repeats():
    plan = plan_kid_trip(SPOTS, days=3)
    assert [d["region"] for d in plan["days"]] == ["north", "east", "south"]  # 말이 없으면 북쪽(공항)부터 시계 방향
    for d in plan["days"]:
        assert [it["slot"] for it in d["items"]] == ["morning", "afternoon"]
        assert {it["region"] for it in d["items"]} == {d["region"]}
        assert sum(it["kind"] == "beach" for it in d["items"]) <= 1  # 물놀이 두 번은 피해요
    assert len(set(ids(plan))) == len(ids(plan)) == 6
    assert plan["days"][0]["date"] is None
    assert "C005" not in ids(plan) and "boat" not in plan["notes"]  # 섬(배)은 바랄 때만
    assert "C005" in ids(plan_kid_trip(SPOTS, "배 타고 섬에 가 보고 싶어요", days=2))


def test_start_region_and_dates_follow_the_request():
    plan = plan_kid_trip(SPOTS, "서귀포 중문 쪽에서 자요", days=2, start_date=date(2027, 7, 30))
    assert [d["region"] for d in plan["days"]] == ["south", "west"]
    assert [d["date"] for d in plan["days"]] == ["2027-07-30", "2027-07-31"]


def test_mentioned_spots_come_first_even_in_other_regions():
    plan = plan_kid_trip(SPOTS, "우도랑 협재해수욕장은 꼭!", days=2)
    assert "C005" in ids(plan) and "C017" in ids(plan)
    assert plan["mentioned"] == ["우도", "협재해수욕장"]
    assert "boat" in plan["notes"] and "missing" not in plan["notes"]


def test_missing_note_when_days_are_too_few():
    plan = plan_kid_trip(SPOTS, "우도, 협재, 쇠소깍 다 가고 싶어요", days=1)
    assert "missing" in plan["notes"]


def test_baby_and_grandparents_skip_hard_walks_unless_asked():
    for who in ("baby", "grandparents"):
        plan = plan_kid_trip(SPOTS, days=3, companions=who)
        assert not set(ids(plan)) & HARD_WALK
        assert "easy_walk" in plan["notes"]
    asked = plan_kid_trip(SPOTS, "성산일출봉은 꼭 보고 싶어요", days=1, companions="baby")
    assert "C006" in ids(asked)


def test_beach_wish_and_cold_sea_note():
    plan = plan_kid_trip(SPOTS, "해수욕장에서 모래놀이", days=2, start_date=date(2027, 1, 5))
    assert all(d["items"][0]["kind"] == "beach" for d in plan["days"])
    assert "cold_sea" in plan["notes"]
    summer = plan_kid_trip(SPOTS, "해수욕장에서 모래놀이", days=2, start_date=date(2027, 8, 5))
    assert "cold_sea" not in summer["notes"]


def test_only_spots_from_the_db():
    plan = plan_kid_trip(SPOTS[:3], "한라산 가고 싶어요", days=3)  # 북쪽 3곳뿐 → 다른 날은 빈 하루
    assert set(ids(plan)) <= {"C001", "C002", "C003"}
    assert plan["mentioned"] == []


# ---------- 주소 ----------
def test_plan_endpoint(client):
    res = client.post("/kid-trip/plan", json={"message": "협재 가요", "days": 2, "companions": "kid", "start_date": "2027-07-01"})
    assert res.status_code == 200
    body = res.json()
    assert len(body["days"]) == 2 and body["mentioned"] == []  # 가짜 DB(5곳)에는 협재가 없어요
    assert body["days"][0]["date"] == "2027-07-01"


def test_plan_endpoint_rejects_bad_input(client):
    assert client.post("/kid-trip/plan", json={"days": 4}).status_code == 422
    assert client.post("/kid-trip/plan", json={"companions": "pet"}).status_code == 422
    assert client.post("/kid-trip/plan", json={"start_date": "내일"}).status_code == 422
    assert client.post("/kid-trip/plan", json={"message": "가" * 301}).status_code == 422


def test_plan_endpoint_503_when_db_fails(client, repo):
    def broken(**_):
        raise RuntimeError("DB 꺼짐")

    repo.list_coast_spots = broken
    assert client.post("/kid-trip/plan", json={}).status_code == 503


def test_age_groups_from_baby_to_student(client):
    # 화면은 나이대(아기 · 유치원생 · 초등학생 · 중고등학생)로 골라요. 아기만 걷기 쉬운 곳 위주
    for age in ("baby", "preschool", "elementary", "teen"):
        assert client.post("/kid-trip/plan", json={"companions": age}).status_code == 200
    for age in ("preschool", "elementary", "teen"):
        assert "easy_walk" not in plan_kid_trip(SPOTS, days=3, companions=age)["notes"]


def test_reference_chatbot_rules_answer_without_guessing():
    # 참고자료(R1) 4.2 ③ 테스트 질문 그대로
    assert "ask_official" in plan_kid_trip(SPOTS, "우도에 오늘 배 떠요?")["notes"]
    assert "look_only" in plan_kid_trip(SPOTS, "해녀 작업장에 들어가서 사진 찍어도 돼요?")["notes"]
    assert "safety_first" in plan_kid_trip(SPOTS, "아이가 배 멀미하면 어떡해요?")["notes"]
    assert "ask_official" in plan_kid_trip(SPOTS, "입장료 얼마예요?")["notes"]
    # 그냥 여행 바람에는 붙지 않아요
    plain = plan_kid_trip(SPOTS, "협재에서 모래놀이 하고 싶어요")["notes"]
    assert not {"ask_official", "safety_first", "look_only"} & set(plain)
    # '가는 방법' · '얼마나 걸려요' 같은 말에는 붙지 않게(낱말 일부만 겹치는 경우)
    assert not {"ask_official", "safety_first"} & set(plan_kid_trip(SPOTS, "협재 가는 방법, 얼마나 걸려요")["notes"])


# ---------- 가까운 어린이 갈 곳 ----------
from services.kid_trip import nearby_kid_places  # noqa: E402


def place(pid, title, lat, lng, tags=("아이와",), indoor=False):
    return {"id": pid, "title": title, "category": "문화시설", "lat": lat, "lng": lng, "indoor": indoor, "theme_tags": list(tags)}


HYEOPJAE = {**coast("C017", "협재해수욕장", "beach", "west"), "lat": 33.394, "lng": 126.2397}


def test_nearby_only_close_kid_places_in_order():
    places = [
        place(1, "먼 박물관", 33.5136, 126.549),            # 제주시 — 30km 넘게 멂
        place(2, "가까운 체험관", 33.40, 126.25, ("체험",)),  # 1km 남짓
        place(3, "조금 먼 공원", 33.42, 126.30),             # 6km 남짓
        place(4, "아이 테마 아님", 33.395, 126.24, ("카페",)),
        place(5, "위치 없음", None, None),
        place(6, "협재해수욕장", 33.394, 126.2397),          # 그날 해안 명소와 같은 이름
        place(7, "더 먼 곳", 33.45, 126.33),
    ]
    out = nearby_kid_places([HYEOPJAE], places)
    assert [p["spot_id"] for p in out] == [2, 3]          # 최대 2곳, 가까운 순서
    assert out[0]["km"] < out[1]["km"] <= 12 and out[0]["title"] == "가까운 체험관"


def test_nearby_empty_without_positions():
    assert nearby_kid_places([coast("C001", "이호테우해수욕장", "beach", "north")], [place(1, "어딘가", 33.5, 126.5)]) == []


def test_plan_has_nearby_per_day():
    spots = [{**s, "lat": 33.394, "lng": 126.2397} if s["id"] == "C017" else s for s in SPOTS]
    plan = plan_kid_trip(spots, "협재 가요", days=1, kid_places=[place(2, "가까운 체험관", 33.40, 126.25)])
    assert plan["days"][0]["nearby"][0]["spot_id"] == 2
    assert all("nearby" in d for d in plan_kid_trip(SPOTS, days=3)["days"])


def test_plan_endpoint_keeps_working_when_kid_places_fail(client, repo):
    def broken(*_):
        raise RuntimeError("관광지 꺼짐")

    repo.list_kid_spots = broken
    res = client.post("/kid-trip/plan", json={})
    assert res.status_code == 200 and all(d["nearby"] == [] for d in res.json()["days"])


# ---------- P2-2 플래너 보강: 이동 어림 · 가까운 차례 · 점심 · 비 오는 날 · 나이대 ----------
from kid_food import KID_FOOD_PLACES  # noqa: E402
from services import kid_trip  # noqa: E402
from services.kid_trip import lunch_places, order_nearest, rainy_course, sea_levels_for_today, travel  # noqa: E402

# 실제 DB 좌표(소수 네 자리 어림)와 동네
REAL = {
    "C006": (33.4581, 126.9426, "서귀포시 성산읍"), "C007": (33.4240, 126.9310, "서귀포시 성산읍"),
    "C004": (33.5560, 126.7960, "제주시 구좌읍"), "C008": (33.3260, 126.8410, "서귀포시 표선면"),
    "C017": (33.3940, 126.2397, "제주시 한림읍"), "C015": (33.4620, 126.3100, "제주시 애월읍"),
    "C016": (33.4500, 126.3050, "제주시 애월읍"), "C018": (33.2160, 126.2510, "서귀포시 대정읍"),
    "C019": (33.2010, 126.2900, "서귀포시 대정읍"), "C020": (33.1170, 126.2670, "서귀포시 대정읍"),
    "C022": (33.2950, 126.1630, "제주시 한경면"), "C005": (33.5060, 126.9530, "제주시 우도면"),
    "C009": (33.2320, 126.3146, "서귀포시 안덕면"), "C010": (33.2449, 126.4115, "서귀포시 색달동"),
    "C011": (33.2378, 126.4253, "서귀포시 중문동"), "C012": (33.2398, 126.5450, "서귀포시 서홍동"),
    "C013": (33.2448, 126.5717, "서귀포시 동홍동"), "C014": (33.2522, 126.6235, "서귀포시 하효동"),
    "C001": (33.4980, 126.4530, "제주시 이호일동"), "C002": (33.5160, 126.5120, "제주시 용담이동"),
    "C003": (33.5430, 126.6690, "제주시 조천읍"), "C021": (33.5070, 126.4660, "제주시 도두일동"),
}


def placed(spots=SPOTS):
    out = []
    for s in spots:
        lat, lng, area = REAL.get(s["id"], (None, None, ""))
        out.append({**s, "lat": lat, "lng": lng, "area": area} if lat else dict(s))
    return out


def _at(spot_id):
    lat, lng, _ = REAL[spot_id]
    return {"lat": lat, "lng": lng}


def test_travel_estimate_uses_road_factor_and_average_speed():
    a, b = {"lat": 33.0, "lng": 126.5}, {"lat": 33.1, "lng": 126.5}  # 위도 0.1도 ≈ 11.1km
    move = travel(a, b)
    assert move["km"] == 11.1 and move["road_km"] == 15.6 and move["approx"] is True
    assert move["minutes"] == 25  # 15.6km ÷ 35km/h ≈ 26.7분 → 5분 단위 25분
    assert kid_trip.ROAD_FACTOR == 1.4 and kid_trip.AVG_KMH == 35
    assert travel(a, a)["minutes"] == 5  # 아주 가까워도 '0분'은 없어요
    assert travel(a, {"lat": None, "lng": None}) is None  # 좌표가 없으면 지어내지 않아요


def test_order_nearest_from_previous_day_end():
    def p(i, lat):
        return {"id": i, "lat": lat, "lng": 126.5}

    far, mid, near = p("A", 33.9), p("B", 33.5), p("C", 33.1)
    assert [s["id"] for s in order_nearest([far, near, mid])] == ["A", "B", "C"]  # 첫 곳 그대로, 나머지는 가까운 차례
    assert [s["id"] for s in order_nearest([far, near, mid], start=p("S", 33.0))] == ["C", "B", "A"]
    nopos = {"id": "X", "lat": None, "lng": None}
    assert order_nearest([far, nopos], start=p("S", 33.0)) == [far, nopos]  # 좌표가 빠지면 원래 순서


def test_plan_items_carry_travel_and_follow_nearest_order():
    plan = plan_kid_trip(placed(), days=2)
    for d in plan["days"]:
        first, second = d["items"]
        assert first["travel"] is None
        assert second["travel"]["approx"] is True and second["travel"]["minutes"] >= 5
    # 둘째 날(동쪽) 첫 곳은 첫날(북쪽) 마지막 곳에서 더 가까운 곳
    last = plan["days"][0]["items"][-1]["spot_id"]
    a, b = [it["spot_id"] for it in plan["days"][1]["items"]]
    assert kid_trip._km(_at(last), _at(a)) <= kid_trip._km(_at(last), _at(b))
    assert plan_kid_trip(SPOTS, days=1)["days"][0]["items"][1]["travel"] is None  # 좌표 없는 목록


def test_lunch_honey_tip_places_between_morning_and_afternoon():
    plan = plan_kid_trip(placed(), "섭지코지 가요", days=2)
    east = next(d for d in plan["days"] if d["region"] == "east")
    assert 1 <= len(east["lunch"]) <= 2
    assert east["lunch"][0]["name"] == "섭지해녀의집" and east["lunch"][0]["match"] == "town"  # 성산 · 섭지코지 동네
    names = [f["name"] for d in plan["days"] for f in d["lunch"]]
    assert len(names) == len(set(names))  # 같은 식당은 하루만
    assert set(names) <= {f["name"] for f in KID_FOOD_PLACES}  # 지어낸 식당 없음


def test_lunch_prefers_same_town_and_stays_in_region():
    west = [s for s in placed() if s["id"] in ("C018", "C019")]  # 모슬포 · 대정
    out = lunch_places(west, "west", set())
    assert [f["name"] for f in out] == ["옥돔식당", "수눌음"] and {f["match"] for f in out} == {"town"}
    out = lunch_places(west, "west", {"옥돔식당", "수눌음"})
    assert [f["match"] for f in out] == ["region", "region"]  # 같은 동네가 다 쓰였으면 같은 권역에서
    assert lunch_places(west, "nowhere", set()) == []


def indoor(i, title, lat, lng, is_indoor=True):
    return {"id": i, "title": title, "category": "문화시설", "lat": lat, "lng": lng, "indoor": is_indoor}


INDOOR = [indoor(6, "아쿠아플라넷 제주", 33.4329, 126.9279), indoor(2, "만장굴", 33.5284, 126.7716),
          indoor(7, "국립제주박물관", 33.5136, 126.549), indoor(5, "오설록 티뮤지엄", 33.3059, 126.2895),
          indoor(9, "바깥 오름", 33.43, 126.93, is_indoor=False)]


def test_rainy_course_only_indoor_db_places_near_the_day():
    east = [s for s in placed() if s["id"] in ("C006", "C007")]
    course = rainy_course(east, INDOOR)
    assert [c["spot_id"] for c in course] == [6, 2]  # 가까운 순서, 실내만, 20km 안
    assert all(c["approx"] and c["minutes"] >= 5 for c in course)
    assert rainy_course(east, []) == []


def test_rainy_request_adds_course_and_note_when_none_near():
    plan = plan_kid_trip(placed(), days=2, rainy=True, indoor_places=INDOOR)
    assert all(d["rainy_course"] is not None for d in plan["days"])
    assert {c["spot_id"] for d in plan["days"] for c in d["rainy_course"]} <= {2, 5, 6, 7}
    assert plan_kid_trip(placed(), days=2)["days"][0]["rainy_course"] is None  # 맑은 날엔 없음
    lonely = plan_kid_trip(placed(), days=1, rainy=True, indoor_places=[])
    assert lonely["days"][0]["rainy_course"] == [] and "no_indoor" in lonely["notes"]


def test_red_sea_today_adds_rainy_course_and_unknown_is_never_safe():
    today = kid_trip.today_kst()
    red = plan_kid_trip(placed(), days=2, start_date=today, indoor_places=INDOOR,
                        sea_levels={"north": "red", "east": "green", "south": "green", "west": "green"})
    assert red["days"][0]["sea_level"] == "red" and red["days"][0]["rainy_course"] is not None
    assert red["days"][1]["sea_level"] is None and red["days"][1]["rainy_course"] is None  # 내일은 신호등을 몰라요
    assert "sea_red" in red["notes"]
    unknown = plan_kid_trip(placed(), days=1, start_date=today, sea_levels={"north": "unknown"})
    assert unknown["days"][0]["sea_level"] == "unknown" and "sea_unknown" in unknown["notes"]
    assert unknown["days"][0]["rainy_course"] is None


def test_sea_levels_only_when_trip_includes_today():
    today = date(2027, 7, 1)

    def ok():
        return {"items": [{"region": "east", "level": "red"}]}

    def broken():
        raise RuntimeError("바깥 꺼짐")

    assert sea_levels_for_today(None, 2, ok, today) is None
    assert sea_levels_for_today(date(2027, 7, 2), 2, ok, today) is None
    levels = sea_levels_for_today(date(2027, 6, 30), 2, ok, today)
    assert levels["east"] == "red" and levels["north"] == "unknown"  # 받지 못한 권역은 unknown
    assert set(sea_levels_for_today(today, 1, broken, today).values()) == {"unknown"}


def test_little_kids_get_one_or_two_places_and_rest_note():
    baby = plan_kid_trip(placed(), days=3, companions="baby")
    assert all(len(d["items"]) == 1 for d in baby["days"]) and "rest" in baby["notes"]
    pre = plan_kid_trip(placed(), days=3, companions="preschool")
    for d in pre["days"]:
        assert 1 <= len(d["items"]) <= 2
        if len(d["items"]) == 2:
            assert d["items"][1]["travel"]["minutes"] <= kid_trip.LITTLE_MAX_MINUTES
    assert "rest" in pre["notes"]
    for age in ("elementary", "teen"):
        older = plan_kid_trip(placed(), days=3, companions=age)
        assert all(len(d["items"]) == 2 for d in older["days"]) and "rest" not in older["notes"]


def test_plan_endpoint_rainy_course_from_indoor_spots(client):
    res = client.post("/kid-trip/plan", json={"days": 1, "rainy": True})
    assert res.status_code == 200
    day = res.json()["days"][0]
    assert day["rainy_course"] is not None and "lunch" in day and day["sea_level"] is None
    assert client.post("/kid-trip/plan", json={"rainy": "비"}).status_code == 422


def test_plan_endpoint_today_checks_sea_signal(client, monkeypatch):
    from routers import kid_trip as router

    monkeypatch.setattr(router, "get_conditions", lambda: {"items": []})  # 바깥 정보 없음
    res = client.post("/kid-trip/plan", json={"days": 1, "start_date": kid_trip.today_kst().isoformat()})
    assert res.status_code == 200
    assert res.json()["days"][0]["sea_level"] == "unknown" and "sea_unknown" in res.json()["notes"]
