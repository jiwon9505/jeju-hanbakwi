"""탐험 미션: 원본 자료(supabase/missions.json)가 규칙을 지키는지, 그리고 /missions 주소.

자료 규칙
- 명소마다 · 나이대마다 2~3개, 멀리서 하는 미션(near_water=false)이 하나 이상 (신호등 빨강 · 정보 없음 날에도 남도록)
- 글은 이미 있는 자료에서만: 각 미션의 basis(근거가 된 말)가 source(어느 자료) 안에 그대로 있어야 하고,
  정답도 그 자료 안의 말이어야 합니다. 새 사실을 지어내면 여기서 걸립니다.
"""

import json
from pathlib import Path
from types import SimpleNamespace

import pytest
from postgrest.exceptions import APIError

from closed_seasons import CLOSED_SEASONS
from constants import AGES, MISSION_TYPES
from repo import SupabaseRepo

ROOT = Path(__file__).resolve().parents[2]
MISSIONS = json.loads((ROOT / "supabase" / "missions.json").read_text(encoding="utf-8"))
SPOTS = {s["id"]: s for s in json.loads((ROOT / "supabase" / "coast_spots.json").read_text(encoding="utf-8"))}
SEED = (ROOT / "supabase" / "seed_missions.sql").read_text(encoding="utf-8")
# 낱말 카드(불턱 · 테왁 · 구쟁기 · 물질)의 뜻풀이는 웹 자료에 있습니다
WORD_CARDS = (ROOT / "web" / "src" / "lib" / "explorer-data.ts").read_text(encoding="utf-8")
WORDS = {"불턱", "테왁", "구쟁기", "물질"}


# ---------------------------------------------------------------- 자료

def test_ids_are_unique_and_named_by_spot_and_age():
    assert len({m["id"] for m in MISSIONS}) == len(MISSIONS)
    for m in MISSIONS:
        assert m["id"].startswith(f"{m['spot_id']}-{m['age']}-")


def test_spot_age_and_type_are_valid():
    for m in MISSIONS:
        assert m["spot_id"] in SPOTS, m["id"]
        assert m["age"] in AGES, m["id"]
        assert m["type"] in MISSION_TYPES, m["id"]
        assert isinstance(m["near_water"], bool)
        assert m["prompt"] and len(m["prompt"]) <= 80


def test_every_spot_has_two_or_three_missions_per_age():
    for spot_id in SPOTS:
        for age in AGES:
            mine = [m for m in MISSIONS if m["spot_id"] == spot_id and m["age"] == age]
            assert 2 <= len(mine) <= 3, (spot_id, age)


def test_every_spot_and_age_keeps_a_far_away_mission():
    # 신호등이 빨강 · 정보 없음이면 화면이 물가 미션을 숨겨요. 그래도 하나는 남아야 합니다.
    for spot_id in SPOTS:
        for age in AGES:
            assert any(not m["near_water"] for m in MISSIONS if m["spot_id"] == spot_id and m["age"] == age), (spot_id, age)


def _month_day(mmdd: str) -> str:
    month, day = mmdd.split("-")
    return f"{int(month)}월 {int(day)}일"


def test_missions_come_only_from_repo_facts():
    for m in MISSIONS:
        source, basis, answer = m["source"], m["basis"], m["answer"]
        if source in ("overview", "kid_tip", "caution"):
            text = SPOTS[m["spot_id"]][source] or ""
            assert basis in text, (m["id"], basis)
            assert answer is None or answer in text, (m["id"], answer)
        elif source.startswith("word:"):
            word = source.split(":", 1)[1]
            assert word in WORDS and basis in WORD_CARDS, m["id"]
            assert answer is None or answer == word or answer in basis, (m["id"], answer)
        elif source.startswith("closed_season:"):
            entry = next(c for c in CLOSED_SEASONS if c["id"] == source.split(":", 1)[1])
            assert basis == entry["name"]
            for mmdd in (entry["start"], entry["end"], entry["exception_start"], entry["exception_end"]):
                if mmdd:
                    assert _month_day(mmdd) in answer, (m["id"], mmdd)
            if entry["exception_where"]:
                assert entry["exception_where"] in answer
        else:
            pytest.fail(f"{m['id']}: 모르는 자료 {source}")


def test_quizzes_have_answers():
    assert all(m["answer"] for m in MISSIONS if m["type"] == "quiz")


def test_seed_sql_is_built_from_json():
    # json 을 고치고 python -m tools.build_missions_seed 를 돌리지 않으면 여기서 걸립니다.
    from tools.build_missions_seed import build

    assert SEED == build(MISSIONS)


# ---------------------------------------------------------------- 주소

def test_missions_ordered_by_spot_age_and_order(client):
    res = client.get("/missions")
    assert res.status_code == 200
    ids = [m["id"] for m in res.json()["items"]]
    assert ids == ["C001-preschool-1", "C001-lower-1", "C001-lower-2", "C001-upper-1", "C004-lower-1", "C004-lower-2"]
    assert res.json()["total"] == 6


def test_missions_filter_by_spot_and_age(client):
    body = client.get("/missions", params={"spot_id": "C001", "age": "lower"}).json()
    assert [m["id"] for m in body["items"]] == ["C001-lower-1", "C001-lower-2"]
    first = body["items"][0]
    assert set(first) == {"id", "spot_id", "age", "type", "prompt", "hint", "answer", "near_water"}
    assert first["answer"] == "말" and body["items"][1]["near_water"] is True


def test_missions_unknown_spot_is_empty_and_bad_age_is_422(client):
    assert client.get("/missions", params={"spot_id": "C999"}).json() == {"items": [], "total": 0}
    assert client.get("/missions", params={"age": "baby"}).status_code == 422


# ---------------------------------------------------------------- repo: 009 가 없는 DB

class MissingTable:
    def select(self, *_):
        return self

    def eq(self, *_):
        return self

    def execute(self):
        raise APIError({"message": "relation public.missions does not exist", "code": "42P01", "hint": None, "details": None})


def test_repo_returns_empty_when_table_missing():
    repo = SupabaseRepo(SimpleNamespace(table=lambda _: MissingTable()))
    assert repo.list_missions(spot_id="C001", age="lower") == []
