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
    assert "caution, official_url)" in SEED
    for s in SPOTS:
        if s["official_url"]:
            assert f"'{s['official_url']}'" in SEED
