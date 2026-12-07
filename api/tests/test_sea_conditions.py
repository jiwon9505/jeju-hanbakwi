"""오늘의 바다 신호등: 색 기준, 외부 실패 때 '정보 없음', 저장(캐시), 주소 모양."""

import pytest

from services import open_meteo, sea_conditions
from services.sea_conditions import judge


@pytest.fixture(autouse=True)
def fresh_cache():
    sea_conditions.clear_cache()
    yield
    sea_conditions.clear_cache()


def fake_ok(monkeypatch, waves=(0.3, 0.9, 1.6, 0.2), wind_rain=((3.0, 10), (4.0, 20), (5.0, 30), (9.5, 0)), calls=None):
    def waves_fn(points):
        if calls is not None:
            calls.append("waves")
        return list(waves)
    monkeypatch.setattr(open_meteo, "fetch_waves", waves_fn)
    monkeypatch.setattr(open_meteo, "fetch_wind_rain", lambda points: list(wind_rain))


def boom(points):
    raise RuntimeError("network down")


# ---------------------------------------------------------------- 색 기준

def test_judge_green_only_when_every_value_is_known_and_low():
    assert judge(0.5, 5.0, 20) == ("green", [])


@pytest.mark.parametrize("wave,wind,rain,expected", [
    (0.8, 1.0, 0, ("yellow", ["wave"])),        # 경계값 그대로면 올라갑니다
    (0.79, 8.99, 59, ("green", [])),
    (0.1, 9.0, 0, ("yellow", ["wind"])),
    (0.1, 1.0, 60, ("yellow", ["rain"])),
    (1.5, 1.0, 0, ("red", ["wave"])),
    (0.1, 14.0, 100, ("red", ["wind"])),        # red 가 있으면 yellow 까닭은 덧붙이지 않아요
    (0.1, 1.0, 100, ("yellow", ["rain"])),      # 비만으로는 red 가 아니에요
])
def test_judge_limits(wave, wind, rain, expected):
    assert judge(wave, wind, rain) == expected


def test_judge_missing_value_is_unknown_not_green():
    assert judge(None, 3.0, 10) == ("unknown", [])
    assert judge(0.2, None, None) == ("unknown", [])


def test_judge_missing_value_still_warns_when_another_is_high():
    assert judge(None, 15.0, None) == ("red", ["wind"])
    assert judge(1.0, None, None) == ("yellow", ["wave"])


# ---------------------------------------------------------------- 서비스

def test_conditions_for_all_regions(monkeypatch):
    fake_ok(monkeypatch)
    data = sea_conditions.get_conditions()
    assert [i["region"] for i in data["items"]] == ["east", "west", "south", "north"]
    assert [i["level"] for i in data["items"]] == ["green", "yellow", "red", "yellow"]
    assert data["fetched_at"] and data["source"] == "Open-Meteo"
    assert {link["key"] for link in data["official_links"]} == {"sea_weather", "tide"}


def test_network_failure_is_unknown_everywhere(monkeypatch):
    monkeypatch.setattr(open_meteo, "fetch_waves", boom)
    monkeypatch.setattr(open_meteo, "fetch_wind_rain", boom)
    data = sea_conditions.get_conditions()
    assert {i["level"] for i in data["items"]} == {"unknown"}
    assert data["fetched_at"] is None


def test_wave_failure_alone_does_not_say_green(monkeypatch):
    monkeypatch.setattr(open_meteo, "fetch_waves", boom)
    monkeypatch.setattr(open_meteo, "fetch_wind_rain", lambda p: [(2.0, 0)] * 4)
    assert {i["level"] for i in sea_conditions.get_conditions()["items"]} == {"unknown"}


def test_cache_reuses_result_but_not_failures(monkeypatch):
    calls = []
    fake_ok(monkeypatch, calls=calls)
    sea_conditions.get_conditions()
    sea_conditions.get_conditions("east")
    assert calls == ["waves"]                    # 30분 안에는 다시 부르지 않아요

    sea_conditions.clear_cache()
    monkeypatch.setattr(open_meteo, "fetch_waves", boom)
    monkeypatch.setattr(open_meteo, "fetch_wind_rain", boom)
    sea_conditions.get_conditions()
    fake_ok(monkeypatch, calls=calls)
    sea_conditions.get_conditions()
    assert calls == ["waves", "waves"]           # 실패한 결과는 저장하지 않아 바로 다시 시도해요


# ---------------------------------------------------------------- 주소

def test_endpoint_shape_and_region_filter(client, monkeypatch):
    fake_ok(monkeypatch)
    body = client.get("/sea-conditions", params={"region": "south"}).json()
    assert len(body["items"]) == 1
    assert body["items"][0] == {"region": "south", "level": "red", "wave_m": 1.6, "wind_ms": 5.0, "rain_prob": 30, "reasons": ["wave"]}
    assert set(body) == {"items", "fetched_at", "source", "source_url", "official_links"}


def test_endpoint_rejects_unknown_region(client):
    assert client.get("/sea-conditions", params={"region": "space"}).status_code == 422


def test_open_meteo_single_point_body_becomes_list():
    assert open_meteo._as_list({"current": {}}) == [{"current": {}}]
