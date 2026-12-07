"""오늘의 바다 신호등: 파고 · 풍속 · 강수확률을 권역별 신호등 색으로 바꿉니다.

색은 참고용입니다. 기상특보와 현장 출입 통제가 우선이고,
값을 받지 못하면 '안전'으로 넘겨짚지 않고 unknown(정보 없음)으로 둡니다.
"""

import time
from datetime import datetime, timedelta, timezone

from constants import REGIONS
from services import open_meteo

# 기준값은 여기 한 곳에만 둡니다. (red 기준, yellow 기준)
LIMITS = {
    "wave": (1.5, 0.8),   # 파고 m
    "wind": (14.0, 9.0),  # 풍속 m/s
    "rain": (None, 60),   # 강수확률 % — 비만으로는 red 로 올리지 않습니다
}

# 권역 대표 지점(바닷가 가까운 곳): 동 성산, 서 협재, 남 서귀포, 북 이호
POINTS = {
    "east": (33.46, 126.94),
    "west": (33.39, 126.23),
    "south": (33.23, 126.57),
    "north": (33.50, 126.45),
}

OFFICIAL_LINKS = [
    {"key": "sea_weather", "url": "https://www.weather.go.kr/w/ocean/forecast/sea-forecast.do"},
    {"key": "tide", "url": "https://www.khoa.go.kr/oceangrid/khoa/intro.do"},
]
SOURCE = {"source": "Open-Meteo", "source_url": "https://open-meteo.com/"}
CACHE_SECONDS = 30 * 60
KST = timezone(timedelta(hours=9))

_cache: dict = {"at": 0.0, "data": None}


def judge(wave: float | None, wind: float | None, rain: int | None) -> tuple[str, list[str]]:
    """(색, 까닭 목록). 순수 함수라 테스트하기 쉽습니다."""
    values = {"wave": wave, "wind": wind, "rain": rain}
    red = [k for k, v in values.items() if v is not None and LIMITS[k][0] is not None and v >= LIMITS[k][0]]
    if red:
        return "red", red
    yellow = [k for k, v in values.items() if v is not None and v >= LIMITS[k][1]]
    if yellow:
        return "yellow", yellow
    if any(v is None for v in values.values()):
        return "unknown", []
    return "green", []


def _fetch_all() -> dict:
    regions = list(POINTS)
    points = [POINTS[r] for r in regions]
    fetched = False
    try:
        waves = open_meteo.fetch_waves(points)
        fetched = True
    except Exception:  # 외부가 실패해도 화면은 '정보 없음'으로 살아 있어야 합니다
        waves = [None] * len(points)
    try:
        wind_rain = open_meteo.fetch_wind_rain(points)
        fetched = True
    except Exception:
        wind_rain = [(None, None)] * len(points)
    items = []
    for r, wave, (wind, rain) in zip(regions, waves, wind_rain):
        level, reasons = judge(wave, wind, rain)
        items.append({"region": r, "level": level, "wave_m": wave, "wind_ms": wind, "rain_prob": rain, "reasons": reasons})
    return {
        "items": items,
        "fetched_at": datetime.now(KST).isoformat(timespec="seconds") if fetched else None,
        **SOURCE,
        "official_links": OFFICIAL_LINKS,
    }


def get_conditions(region: str | None = None) -> dict:
    now = time.time()
    data = _cache["data"]
    # 모두 실패한 결과는 저장하지 않아, 다음 요청에서 다시 시도합니다.
    if data is None or now - _cache["at"] > CACHE_SECONDS:
        data = _fetch_all()
        if data["fetched_at"]:
            _cache.update(at=now, data=data)
    if region in REGIONS:
        data = {**data, "items": [i for i in data["items"] if i["region"] == region]}
    return data


def clear_cache() -> None:
    _cache.update(at=0.0, data=None)
