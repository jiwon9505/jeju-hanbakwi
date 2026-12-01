"""금어기 주소(/closed-seasons)와 자료 모양 확인."""

import re

from closed_seasons import CLOSED_SEASONS, GROUPS

MMDD = re.compile(r"^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$")


def test_closed_seasons_all(client):
    body = client.get("/closed-seasons").json()
    assert body["total"] == len(body["items"]) == len(CLOSED_SEASONS)
    assert "별표 1" in body["law"] and body["source_url"].startswith("https://www.law.go.kr/")
    sora = next(c for c in body["items"] if c["id"] == "sora")
    # 법령: 제주(추자도 제외) 6.1~8.31, 추자도 7.1~8.31
    assert (sora["start"], sora["end"], sora["scope"]) == ("06-01", "08-31", "jeju")
    assert (sora["exception_where"], sora["exception_start"], sora["exception_end"]) == ("추자도", "07-01", "08-31")
    assert sora["local_name"] == "구쟁기"


def test_closed_seasons_filter_by_group(client):
    fish = client.get("/closed-seasons", params={"group": "fish"}).json()
    assert fish["total"] > 0 and all(c["group"] == "fish" for c in fish["items"])
    assert client.get("/closed-seasons", params={"group": "whale"}).status_code == 422


def test_closed_season_rows_are_well_formed():
    ids = [c["id"] for c in CLOSED_SEASONS]
    assert len(ids) == len(set(ids)), "id 가 겹치면 안 돼요"
    for c in CLOSED_SEASONS:
        assert c["group"] in GROUPS
        assert c["scope"] in ("jeju", "all")
        assert MMDD.match(c["start"]) and MMDD.match(c["end"]), c["id"]
        # 예외 지역은 세 칸이 함께 있거나 함께 없어야 해요
        trio = (c["exception_where"], c["exception_start"], c["exception_end"])
        assert all(x is None for x in trio) or all(x is not None for x in trio), c["id"]
    # 무리마다 퀴즈를 낼 수 있을 만큼(보기 3개) 있어야 해요
    for g in GROUPS:
        assert sum(c["group"] == g for c in CLOSED_SEASONS) >= 3, g
