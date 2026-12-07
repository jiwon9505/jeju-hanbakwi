"""허니팁 식당 서버 사본(kid_food.py)이 두 화면 목록과 같은지. 한쪽만 고치면 여기서 알려 줘요."""

import json
import re
from pathlib import Path

import pytest

from constants import REGIONS
from kid_food import KID_FOOD_PLACES

ROOT = Path(__file__).resolve().parents[2]
WEB = ROOT / "web" / "src" / "lib" / "explorer-data.ts"
APP = ROOT / "app" / "assets" / "explorer" / "content.json"
SERVER = {(f["dish"], f["name"], f["query"], f["area"]) for f in KID_FOOD_PLACES}


def test_every_place_has_a_region():
    assert all(f["region"] in REGIONS for f in KID_FOOD_PLACES)
    assert len({f["name"] for f in KID_FOOD_PLACES}) == len(KID_FOOD_PLACES)


@pytest.mark.skipif(not WEB.exists(), reason="웹 폴더가 없는 배포 환경")
def test_same_as_web_list():
    text = WEB.read_text(encoding="utf8")
    body = text[text.index("export const KID_FOOD_PLACES"):text.index("export const BENEFIT_GROUPS")]
    rows = re.findall(r'dish: "([^"]*)", name: "([^"]*)", query: "([^"]*)".*?area: \{ ko: "([^"]*)"', body, re.S)
    assert set(rows) == SERVER


@pytest.mark.skipif(not APP.exists(), reason="앱 폴더가 없는 배포 환경")
def test_same_as_app_list():
    places = json.loads(APP.read_text(encoding="utf8"))["food"]["places"]
    assert {(p["dish"], p["name"], p["query"], p["area"]["ko"]) for p in places} == SERVER
