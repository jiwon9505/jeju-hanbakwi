"""마을어장 생물 조사 요약 계산(sea_life.py). CSV 없이 줄 몇 개를 직접 만들어 확인합니다."""

import json
from pathlib import Path

from constants import REGIONS, SEASONS, TAXA
from collections import Counter

from datetime import date

from sea_life import (COOP_REGION, STATION_REGION, fish_name, is_catch, month_season, pick_signature,
                      round_seasons, summarize, summarize_fish)
from tools.fetch_fish import COOPS, last_twelve_months


def row(station="평대", date="2019-04-10", rnd="1", line="1", depth="5", species="소라", density="", biomass=""):
    return {
        "측정 연도": date[:4] if date else "2015", "측정 일자": date, "측정 차수": rnd, "정점명": station,
        "측정 라인": line, "수심": depth, "종(국명)": species, "종(영명)": "",
        "단위면적당 개체수": density, "단위면적당 생물량": biomass,
    }


def test_month_season():
    assert month_season("2019-04-10") == "spring"
    assert month_season("2019-08-01") == "summer"
    assert month_season("2019-11-30") == "autumn"
    assert month_season("2020-02-03") == "winter" and month_season("2015-12-01") == "winter"
    assert month_season("") is None and month_season("2019-13-01") is None


def test_round_without_date_follows_majority_season():
    rows = [row(date="2019-06-01", rnd="2"), row(date="2019-06-20", rnd="2"), row(date="2019-05-30", rnd="2")]
    assert round_seasons(rows) == {"2": "summer"}


def test_summary_means_per_survey_and_counts_species():
    rows = [
        # 같은 조사(평대·라인1·5m)에서 두 종 → 개체수·생물량은 더해서 조사 한 번 값
        row(species="소라", density="10", biomass="100"),
        row(species="보라성게", density="5", biomass="50"),
        # 다른 조사(라인2) 한 번
        row(line="2", species="소라", density="3", biomass="30"),
        # 일자가 없는 줄은 차수 1 → 봄
        row(date="", rnd="1", line="3", species="바퀴고둥"),
    ]
    items, skipped = summarize(rows, "benthos", "단위면적당 개체수", "단위면적당 생물량")
    assert not skipped
    (cell,) = items
    assert (cell["region"], cell["season"], cell["samples"]) == ("east", "spring", 3)
    assert cell["species_count"] == 3
    assert cell["density"] == 9.0      # (15 + 3) / 값이 있는 조사 2번
    assert cell["biomass"] == 90.0     # (150 + 30) / 2
    assert cell["top_species"][0] == "소라"  # 두 조사에서 나옴


def test_unknown_station_and_missing_season_are_skipped_not_guessed():
    rows = [row(station="용운"), row(date="", rnd=""), row(species="")]
    items, skipped = summarize(rows, "seaweed", None, "단위면적당 생물량")
    assert items == []
    assert sum(skipped.values()) == 3


def test_every_mapped_station_uses_known_region():
    assert set(STATION_REGION.values()) == set(REGIONS)


def test_built_summary_matches_choices():
    # tools/build_sea_life.py 가 만든 결과(저장소에 있음)가 선택지를 벗어나지 않는지
    root = Path(__file__).resolve().parents[2]
    items = json.loads((root / "supabase" / "sea_life_stats.json").read_text(encoding="utf-8"))
    assert len(items) == len(TAXA) * len(REGIONS) * len(SEASONS)
    for it in items:
        assert it["taxon"] in TAXA and it["region"] in REGIONS and it["season"] in SEASONS
        assert it["samples"] > 0 and len(it["top_species"]) <= 4
        assert set(it["catch_species"]) <= set(it["top_species"])
        if it["taxon"] == "seaweed":
            assert it["density"] is None
    # 한 권역 안에서는 계절끼리 대표 생물이 겹치지 않음
    for taxon in TAXA:
        for region in REGIONS:
            picks = [sp for it in items if it["taxon"] == taxon and it["region"] == region for sp in it["top_species"]]
            assert len(picks) == len(set(picks)), (taxon, region)
    # 물고기도 권역 안에서 계절끼리 겹치지 않고, 해조류 줄은 비어 있음
    for region in REGIONS:
        fish = [sp for it in items if it["taxon"] == "benthos" and it["region"] == region for sp in it["fish_species"]]
        assert len(fish) == len(set(fish)), region
    assert all(not it["fish_species"] for it in items if it["taxon"] == "seaweed")


def test_signature_never_repeats_across_seasons_in_a_region():
    # 소라는 네 계절 모두 가장 흔하지만 한 계절에만 들어가고, 나머지 계절은 그 계절 특유의 종이 채움
    cells = {
        ("east", "spring"): (Counter({"소라": 10, "봄군소": 6}), 10),
        ("east", "summer"): (Counter({"소라": 10, "여름해면": 6}), 10),
        ("east", "autumn"): (Counter({"소라": 10, "가을산호": 6}), 10),
        ("east", "winter"): (Counter({"소라": 3, "겨울불가사리": 2}), 3),
    }
    got = pick_signature(cells, "benthos", picks=2)
    all_picks = [sp for v in got.values() for sp in v]
    assert all_picks.count("소라") == 1
    assert "여름해면" in got[("east", "summer")] and "가을산호" in got[("east", "autumn")]
    # 겨울은 흔한 소라보다 겨울에만 유난히 많은 종을 먼저 대표로 고름
    assert got[("east", "winter")][0] == "겨울불가사리"


def test_catch_species_come_first_and_groups_last():
    cells = {
        ("north", "spring"): (Counter({"오분자기": 4, "예쁜해면": 4, "해면류": 4}), 10),
        ("north", "summer"): (Counter({"바퀴고둥": 10}), 10),
    }
    got = pick_signature(cells, "benthos", picks=3)
    assert got[("north", "spring")] == ["오분자기", "예쁜해면", "해면류"]
    assert is_catch("seaweed", "큰열매모자반") and not is_catch("seaweed", "무절산호조류")


def fish_row(day="20260715", coop="372", code="610101", name="갈치류"):
    return {"csmtDe": day, "mxtrCode": coop, "mprcStdCode": code, "mprcStdCodeNm": name}


def test_fish_summary_counts_days_and_keeps_only_fish():
    rows = [
        fish_row(), fish_row(name="자리돔"), fish_row(day="20260716"),     # 한림(서) 여름 이틀
        fish_row(code="640100", name="문어"),                            # 두족류는 물고기가 아님
        fish_row(name="기타돔류"),                                       # '기타'는 이름이 아니라 뺌
        fish_row(coop="516", name="넙치"),                               # 양식 수협은 받지 않음
        fish_row(day="20260110", coop="368", name="옥돔"),               # 서귀포(남) 겨울
    ]
    got = summarize_fish(rows)
    assert got[("west", "summer")] == {"fish_days": 2, "fish_count": 2, "fish_species": ["갈치", "자리돔"]}
    assert got[("south", "winter")]["fish_species"] == ["옥돔"]
    assert ("west", "winter") not in got


def test_fish_helpers():
    assert fish_name("갈치류") == "갈치" and fish_name("방어") == "방어" and fish_name("류") == "류"
    assert is_catch("fish", "방어") and not is_catch("fish", "보구치")
    assert COOPS == COOP_REGION  # 받는 수협과 요약하는 수협이 같아야 함
    assert last_twelve_months(date(2026, 12, 1)) == ("20251201", "20261130")
    assert last_twelve_months(date(2026, 1, 15)) == ("20250101", "20251231")
