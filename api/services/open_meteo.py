"""Open-Meteo 에서 권역 대표 지점의 지금 파고 · 풍속, 앞으로 6시간 강수확률을 받아 옵니다.

무료이고 키가 없어도 됩니다. 이미 쓰는 httpx 만 씁니다.
좌표 여러 개를 쉼표로 한 번에 보내면 지점마다 하나씩 목록으로 돌려줍니다.
"""

import httpx

MARINE_URL = "https://marine-api.open-meteo.com/v1/marine"
FORECAST_URL = "https://api.open-meteo.com/v1/forecast"
TIMEOUT_SECONDS = 8


def _as_list(body) -> list[dict]:
    # 좌표가 하나면 목록이 아니라 한 덩어리로 옵니다.
    return body if isinstance(body, list) else [body]


def _get(url: str, params: dict) -> list[dict]:
    res = httpx.get(url, params=params, timeout=TIMEOUT_SECONDS)
    res.raise_for_status()
    return _as_list(res.json())


def fetch_waves(points: list[tuple[float, float]]) -> list[float | None]:
    """지점마다 지금 파고(m). 바다 격자 밖이면 None."""
    body = _get(MARINE_URL, {
        "latitude": ",".join(str(p[0]) for p in points),
        "longitude": ",".join(str(p[1]) for p in points),
        "current": "wave_height",
    })
    return [(b.get("current") or {}).get("wave_height") for b in body]


def fetch_wind_rain(points: list[tuple[float, float]]) -> list[tuple[float | None, int | None]]:
    """지점마다 (지금 풍속 m/s, 앞으로 6시간 가장 높은 강수확률 %)."""
    body = _get(FORECAST_URL, {
        "latitude": ",".join(str(p[0]) for p in points),
        "longitude": ",".join(str(p[1]) for p in points),
        "current": "wind_speed_10m",
        "wind_speed_unit": "ms",
        "hourly": "precipitation_probability",
        "forecast_hours": 6,
        "timezone": "Asia/Seoul",
    })
    out = []
    for b in body:
        wind = (b.get("current") or {}).get("wind_speed_10m")
        probs = [p for p in (b.get("hourly") or {}).get("precipitation_probability", []) if p is not None]
        out.append((wind, max(probs) if probs else None))
    return out
