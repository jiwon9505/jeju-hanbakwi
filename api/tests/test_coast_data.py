"""해안 명소 원본 자료(supabase/coast_spots.json)와 seed SQL 이 어긋나지 않는지 봅니다.

예전에는 웹(web/src/lib/sample-spots.json)에서 확인하던 것을, 자료가 DB 로 옮겨 오면서 여기로 옮겼습니다.
"""

import json
from pathlib import Path

from constants import KINDS, REGIONS

ROOT = Path(__file__).resolve().parents[2]
SPOTS = json.loads((ROOT / "supabase" / "coast_spots.json").read_text(encoding="utf-8"))
SEED = (ROOT / "supabase" / "seed_coast_spots.sql").read_text(encoding="utf-8")


def test_twenty_six_spots_with_unique_ids():
    # 웹 화면(explorer-data.ts)의 26곳(기존 22곳 + 권역별 대표 포구 4곳)과 같은 수.
    assert len(SPOTS) == 26
    assert len({s["id"] for s in SPOTS}) == 26
    # 모든 권역에 포구·항(port)이 최소 1곳씩 있는지 확인
    assert {s["region"] for s in SPOTS if s["kind"] == "port"} == {"north", "east", "south", "west"}


def test_every_spot_is_in_seed_sql():
    # json 을 고치고 seed 를 다시 만들지 않으면 여기서 걸립니다.
    for s in SPOTS:
        assert f"'{s['id']}', '{s['name']}'" in SEED


def test_choices_and_coordinates_are_in_jeju():
    for s in SPOTS:
        assert s["region"] in REGIONS and s["kind"] in KINDS
        assert 33.0 < s["lat"] < 33.6 and 126.1 < s["lng"] < 127.0
        assert s["kid_tip"]


def test_drawn_pictures_exist_in_web_public():
    # 22곳 모두 직접 그린 그림이고, 웹(web/public)이 내주는 상대 경로입니다.
    # 파일 이름을 잘못 적으면 화면에 빈 그림이 나오므로 여기서 잡습니다.
    for s in SPOTS:
        assert s["image_url"].startswith("/coast/") and s["image_url"].endswith(".svg")
        assert (ROOT / "web" / "public" / s["image_url"].lstrip("/")).is_file()
        assert s["image_credit"] == "직접 그린 그림" and s["image_license"] == "CC0"
        assert s["image_source_url"] == s["image_url"]


def test_every_spot_has_a_picture():
    assert all(s["image_url"] for s in SPOTS)

# 트윈쉽스 참고자료(R1) 3절과 정확히 같은 곳만. 바꾸면 docs/api.md 의 대응표도 함께 고칩니다.
REFERENCE_MATCHES = {
    "C001", "C005", "C006", "C009", "C011", "C014", "C018", "C019", "C020", "C022",
    "C023", "C024", "C025", "C026",
}


def test_reference_caution_and_link_only_for_matched_spots():
    for s in SPOTS:
        if s["id"] in REFERENCE_MATCHES:
            assert s["caution"] and s["official_url"].startswith(("https://", "http://"))
        else:
            # 참고자료에 없는 곳은 지어내지 않고 비워 둡니다. (도두봉 C021 ≠ 도두항 X04)
            assert s["caution"] is None and s["official_url"] is None


def test_reference_columns_are_in_seed_sql():
    assert "caution, official_url," in SEED
    for s in SPOTS:
        if s["official_url"]:
            assert f"'{s['official_url']}'" in SEED


# ---------------------------------------------------------------- 정보 카드 (008)

def test_seed_sql_is_built_from_json():
    # json 을 고치고 python -m tools.build_coast_seed 를 돌리지 않으면 여기서 걸립니다.
    from tools.build_coast_seed import build

    assert SEED == build(SPOTS)  # read_text 가 줄바꿈(CRLF)을 맞춰 줍니다


def test_explore_points_come_only_from_overview():
    # 탐험 포인트는 지어내지 않고 그 명소 소개 글(overview)에 있는 말만 씁니다.
    for s in SPOTS:
        assert 1 <= len(s["explore_points"]) <= 3
        for point in s["explore_points"]:
            assert point in s["overview"], (s["id"], point)


def test_stay_minutes_is_recommendation_by_kind():
    # 사실 정보가 아니라 종류별 어림 추천값입니다(docs/api.md). 곳마다 다른 숫자를 지어내지 않게 표 하나로 묶습니다.
    by_kind = {"beach": 90, "sight": 60, "port": 40, "island": 120}
    assert all(s["stay_minutes"] == by_kind[s["kind"]] for s in SPOTS)


def test_image_kind_matches_image_credit():
    for s in SPOTS:
        assert s["image_kind"] == ("illustration" if s["image_credit"] == "직접 그린 그림" else s["image_kind"])
        assert s["image_kind"] in ("photo", "illustration", "ai")


def test_unsourced_info_is_null_and_unverified():
    # 출처 · 확인한 날이 없으면 주소 · 운영시간 · 요금 · 쉬는 날도 없고 '검증 필요'입니다.
    for s in SPOTS:
        if not (s["info_source"] and s["info_checked_at"]):
            assert s["address"] is None and s["hours"] is None and s["fee"] is None and s["closed_days"] is None
            assert s["info_status"] == "검증 필요"
        if s["kind"] in ("beach", "port"):
            assert s["hours"] is None  # 늘 열린 곳. 화면이 '상시 개방 — 출입 통제는 공식 안내 확인'으로 씁니다


# ---------------------------------------------------------------- 주소 가져오기 도구 (TourAPI, 네트워크 없이)

def test_fetch_address_picks_same_name_nearby_only():
    from tools.fetch_coast_address import apply_match, pick_match

    spot = {"id": "C018", "name": "모슬포항", "kind": "port", "lat": 33.217, "lng": 126.251}
    items = [
        {"title": "모슬포항 방어축제", "addr1": "다른 곳", "mapy": "33.217", "mapx": "126.251"},   # 이름 다름
        {"title": "모슬포 항", "addr1": "먼 곳", "mapy": "33.5", "mapx": "126.5"},                 # 이름 같지만 멂
        {"title": "모슬포항", "addr1": "제주특별자치도 서귀포시 대정읍", "addr2": "", "mapy": "33.2175", "mapx": "126.2505"},
    ]
    item = pick_match(spot, items)
    assert item["addr1"] == "제주특별자치도 서귀포시 대정읍"
    done = apply_match(spot, item, "2026-12-07")
    assert done["address"] == "제주특별자치도 서귀포시 대정읍" and done["info_status"] == "확인됨"
    assert done["info_checked_at"] == "2026-12-07" and "TourAPI" in done["info_source"]


def test_fetch_address_leaves_unfound_and_sights_unverified():
    from tools.fetch_coast_address import apply_match, pick_match

    sight = {"id": "C006", "name": "성산일출봉", "kind": "sight", "lat": 33.4581, "lng": 126.9425, "address": None}
    assert pick_match(sight, [{"title": "성산일출봉", "addr1": "", "mapy": "33.458", "mapx": "126.942"}]) is None
    assert apply_match(sight, None, "2026-12-07") == sight
    found = apply_match(sight, {"addr1": "서귀포시 성산읍"}, "2026-12-07")
    assert found["info_status"] == "검증 필요"  # 운영시간 · 요금을 아직 확인하지 않았으므로
