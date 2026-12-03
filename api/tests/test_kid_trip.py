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
