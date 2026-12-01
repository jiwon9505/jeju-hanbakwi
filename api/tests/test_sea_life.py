"""마을어장 생물 조사 요약 계산(sea_life.py). CSV 없이 줄 몇 개를 직접 만들어 확인합니다."""

import json
from pathlib import Path

from constants import REGIONS, SEASONS, TAXA
from sea_life import STATION_REGION, month_season, round_seasons, summarize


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
        assert it["samples"] > 0 and len(it["top_species"]) <= 3
        if it["taxon"] == "seaweed":
            assert it["density"] is None
