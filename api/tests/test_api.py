"""주소별 동작. docs/api.md 의 약속을 지키는지 확인합니다."""


def test_health_and_meta(client):
    assert client.get("/health").json() == {"status": "ok"}
    meta = client.get("/meta").json()
    assert "바다" in meta["themes"]
    assert meta["areas"] == ["제주시", "서귀포시", "동부", "서부"]
    assert "쇼핑" in meta["categories"]
    assert meta["regions"] == ["east", "west", "south", "north"]
    assert meta["kinds"] == ["beach", "sight", "port", "island"]


# ---------------------------------------------------------------- 관광지

def test_spots_default_page(client):
    body = client.get("/spots").json()
    assert body["page"] == 1 and body["size"] == 20
    assert len(body["items"]) == 12
    assert body["total"] == 12
    first = body["items"][0]
    assert set(first) == {"id", "title", "category", "area", "address", "lat", "lng", "image_url", "image_credit", "image_source_url", "overview", "one_liner", "theme_tags", "indoor"}


def test_spots_paging(client):
    last = client.get("/spots", params={"page": 3, "size": 5}).json()
    assert [s["id"] for s in last["items"]] == [11, 12]
    assert last["total"] == 12
    assert client.get("/spots", params={"page": 4, "size": 5}).json()["items"] == []


def test_spots_bad_query_is_rejected(client):
    assert client.get("/spots", params={"size": 0}).status_code == 422
    assert client.get("/spots", params={"size": 51}).status_code == 422
    assert client.get("/spots", params={"page": 0}).status_code == 422


def test_spot_detail_and_404(client):
    assert client.get("/spots/1").json()["title"] == "성산일출봉"
    missing = client.get("/spots/9999")
    assert missing.status_code == 404
    assert "detail" in missing.json()


# ---------------------------------------------------------------- 해안 명소 (꼬마 탐험대)

def test_coast_spots_all(client):
    body = client.get("/coast-spots").json()
    assert body["total"] == 5
    assert [s["id"] for s in body["items"]] == ["C001", "C002", "C004", "C005", "C010"]
    assert set(body["items"][0]) == {
        "id", "name", "kind", "region", "area", "lat", "lng", "overview", "kid_tip",
        "image_url", "image_credit", "image_license", "image_source_url", "caution", "official_url",
        "address", "stay_minutes", "explore_points", "image_kind", "info_source", "info_checked_at",
        "hours", "fee", "closed_days", "info_status", "updated_at",
    }


def test_coast_spots_filter_by_region_and_kind(client):
    east = client.get("/coast-spots", params={"region": "east"}).json()
    assert [s["name"] for s in east["items"]] == ["월정리해변", "우도"]
    beaches = client.get("/coast-spots", params={"kind": "beach"}).json()
    assert beaches["total"] == 2
    both = client.get("/coast-spots", params={"region": "north", "kind": "sight"}).json()
    assert [s["id"] for s in both["items"]] == ["C002"]
    assert client.get("/coast-spots", params={"region": "south"}).json() == {"items": [], "total": 0}


def test_coast_spots_bad_query_is_rejected(client):
    # 선택지에 없는 값은 DB 까지 가지 않고 422
    assert client.get("/coast-spots", params={"region": "동부"}).status_code == 422
    assert client.get("/coast-spots", params={"kind": "mountain"}).status_code == 422


def test_coast_spot_detail_and_404(client):
    spot = client.get("/coast-spots/C002").json()
    assert spot["name"] == "용두암"
    assert spot["kid_tip"]
    assert spot["image_credit"] and spot["image_license"]
    missing = client.get("/coast-spots/C999")
    assert missing.status_code == 404
    assert "detail" in missing.json()


def test_coast_spot_reference_caution_and_link(client):
    # 참고자료에 같은 곳이 있으면 주의 · 공식 링크가 내려가고, 없으면 null 로 내려갑니다.
    ihoteu = client.get("/coast-spots/C001").json()
    assert ihoteu["caution"] and ihoteu["official_url"].startswith("https://")
    yongduam = client.get("/coast-spots/C002").json()
    assert yongduam["caution"] is None and yongduam["official_url"] is None


def test_coast_spot_info_card_fields(client):
    # 정보 카드 칸(008)과 updated_at 이 내려갑니다. 확인한 곳만 출처 · 확인한 날이 있고, 나머지는 '검증 필요' + 빈 값.
    checked = client.get("/coast-spots/C010").json()
    assert checked["info_status"] == "확인됨"
    assert checked["address"] and checked["info_source"] and checked["info_checked_at"] == "2026-12-07"
    assert checked["hours"] is None  # 포구는 운영시간이 없어 비워 둡니다
    unchecked = client.get("/coast-spots/C002").json()
    assert unchecked["info_status"] == "검증 필요"
    assert unchecked["address"] is None and unchecked["info_source"] is None
    assert unchecked["image_kind"] == "photo" and unchecked["stay_minutes"] == 60
    assert unchecked["explore_points"] and unchecked["updated_at"]


def test_coast_spot_info_status_defaults_to_unverified():
    # 서버가 값을 못 받으면 '확인됨'이 아니라 '검증 필요'가 기본입니다(확인 안 된 걸 사실처럼 보이지 않게).
    from schemas import CoastSpot

    spot = CoastSpot(id="C999", name="시험", kind="beach", region="east")
    assert spot.info_status == "검증 필요" and spot.explore_points == [] and spot.image_kind is None


# ---------------------------------------------------------------- 마을어장 생물 조사 요약

def test_sea_life_all_and_shape(client):
    body = client.get("/sea-life").json()
    assert body["total"] == 4
    assert set(body["items"][0]) == {
        "taxon", "region", "season", "samples", "species_count", "density", "biomass", "top_species",
        "catch_species", "years",
        "fish_species", "fish_count", "fish_days",
    }


def test_sea_life_filters(client):
    benthos = client.get("/sea-life", params={"taxon": "benthos"}).json()
    assert {c["season"] for c in benthos["items"]} == {"spring", "winter"}
    one = client.get("/sea-life", params={"taxon": "seaweed", "region": "east", "season": "spring"}).json()
    assert one["total"] == 1 and one["items"][0]["density"] is None  # 해조류는 개체수 자료가 없음
    assert client.get("/sea-life", params={"region": "west"}).json() == {"items": [], "total": 0}


def test_sea_life_bad_query_is_rejected(client):
    assert client.get("/sea-life", params={"taxon": "plankton"}).status_code == 422
    assert client.get("/sea-life", params={"season": "봄"}).status_code == 422
    assert client.get("/sea-life", params={"region": "center"}).status_code == 422
