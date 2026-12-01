"""해안 명소 원본 자료(supabase/coast_spots.json)와 seed SQL 이 어긋나지 않는지 봅니다.

예전에는 웹(web/src/lib/sample-spots.json)에서 확인하던 것을, 자료가 DB 로 옮겨 오면서 여기로 옮겼습니다.
"""

import json
from pathlib import Path

from constants import KINDS, REGIONS

ROOT = Path(__file__).resolve().parents[2]
SPOTS = json.loads((ROOT / "supabase" / "coast_spots.json").read_text(encoding="utf-8"))
SEED = (ROOT / "supabase" / "seed_coast_spots.sql").read_text(encoding="utf-8")


def test_twenty_spots_with_unique_ids():
    assert len(SPOTS) == 20
    assert len({s["id"] for s in SPOTS}) == 20


def test_every_spot_is_in_seed_sql():
    # json 을 고치고 seed 를 다시 만들지 않으면 여기서 걸립니다.
    for s in SPOTS:
        assert f"'{s['id']}', '{s['name']}'" in SEED


def test_choices_and_coordinates_are_in_jeju():
    for s in SPOTS:
        assert s["region"] in REGIONS and s["kind"] in KINDS
        assert 33.0 < s["lat"] < 33.6 and 126.1 < s["lng"] < 127.0
        assert s["kid_tip"]


def test_photos_are_copyright_free_with_credit():
    for s in [x for x in SPOTS if x["image_url"] and x["image_url"].startswith("https://")]:
        assert s["image_license"] in ("CC0", "퍼블릭 도메인")
        assert s["image_credit"]
        assert s["image_source_url"].startswith("https://commons.wikimedia.org/")


def test_drawn_pictures_exist_in_web_public():
    # 직접 그린 그림은 웹(web/public)이 내주는 상대 경로입니다. 파일 이름을 잘못 적으면 화면에 빈 그림이 나오므로 여기서 잡습니다.
    drawn = [x for x in SPOTS if x["image_url"] and not x["image_url"].startswith("https://")]
    assert drawn
    for s in drawn:
        assert s["image_url"].startswith("/coast/") and s["image_url"].endswith(".svg")
        assert (ROOT / "web" / "public" / s["image_url"].lstrip("/")).is_file()
        assert s["image_credit"] == "직접 그린 그림" and s["image_license"] == "CC0"
        assert s["image_source_url"] == s["image_url"]


def test_every_spot_has_a_picture():
    assert all(s["image_url"] for s in SPOTS)
