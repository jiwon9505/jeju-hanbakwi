"""테스트용 가짜 DB. repo.SupabaseRepo 와 같은 함수를 메모리 안에서 흉내 냅니다."""


def make_spot(spot_id: int, title: str, category: str, area: str, theme_tags: list[str], indoor: bool) -> dict:
    """필드는 schemas.Spot 과 같습니다."""
    return {
        "id": spot_id,
        "title": title,
        "category": category,
        "area": area,
        "address": f"제주특별자치도 {title}",
        "lat": 33.4,
        "lng": 126.5,
        "image_url": None,
        "image_credit": None,
        "image_source_url": None,
        "overview": f"{title} 소개 글입니다.",
        "one_liner": f"{title} 한 줄 소개입니다.",
        "theme_tags": theme_tags,
        "indoor": indoor,
    }


# 테스트 안에 직접 적은 관광지 12건
SPOTS = [
    make_spot(1, "성산일출봉", "관광지", "동부", ["바다", "오름", "사진"], False),
    make_spot(2, "만장굴", "관광지", "동부", [], True),
    make_spot(3, "협재해수욕장", "관광지", "서부", ["바다", "아이와"], False),
    make_spot(4, "천지연폭포", "관광지", "서귀포시", ["숲", "폭포"], False),
    make_spot(5, "오설록 티뮤지엄", "문화시설", "서부", ["박물관", "카페"], True),
    make_spot(6, "아쿠아플라넷 제주", "문화시설", "동부", ["아이와"], True),
    make_spot(7, "국립제주박물관", "문화시설", "제주시", ["박물관", "체험", "역사", "아이와"], True),
    make_spot(8, "사려니숲길", "관광지", "동부", ["숲"], False),
    make_spot(9, "새별오름", "관광지", "서부", ["오름"], False),
    make_spot(10, "카멜리아힐", "관광지", "서부", ["사진"], False),
    make_spot(11, "동문재래시장", "쇼핑", "제주시", ["시장"], False),
    make_spot(12, "흑돼지거리", "음식점", "제주시", [], False),
]


def make_coast(spot_id: str, name: str, kind: str, region: str, photo: bool = False) -> dict:
    """필드는 schemas.CoastSpot 과 같습니다."""
    return {
        "id": spot_id,
        "name": name,
        "kind": kind,
        "region": region,
        "area": "제주시",
        "lat": 33.5,
        "lng": 126.5,
        "overview": f"{name} 소개 글입니다.",
        "kid_tip": "어른 손을 꼭 잡아요.",
        "image_url": "https://example.com/a.jpg" if photo else None,
        "image_credit": "찍은 사람" if photo else None,
        "image_license": "퍼블릭 도메인" if photo else None,
        "image_source_url": "https://example.com/a" if photo else None,
        "caution": "방파제 위 파도 주의" if spot_id == "C001" else None,
        "official_url": "https://www.visitjeju.net/" if spot_id == "C001" else None,
        # 정보 카드(008): 포구 C010 만 출처 · 확인한 날이 있는 '확인됨', 나머지는 비워 둔 '검증 필요'
        "address": "제주특별자치도 서귀포시 대정읍" if spot_id == "C010" else None,
        "stay_minutes": {"beach": 90, "sight": 60, "port": 40, "island": 120}[kind],
        "explore_points": [f"{name} 풍경"],
        "image_kind": "photo" if photo else "illustration",
        "info_source": "한국관광공사 TourAPI" if spot_id == "C010" else None,
        "info_checked_at": "2026-12-07" if spot_id == "C010" else None,
        "hours": None,
        "fee": None,
        "closed_days": None,
        "info_status": "확인됨" if spot_id == "C010" else "검증 필요",
        "updated_at": "2026-12-07T00:00:00+00:00",
    }


# 테스트 안에 직접 적은 해안 명소 5건 (권역·종류가 고루 섞이게)
COAST_SPOTS = [
    make_coast("C001", "이호테우해수욕장", "beach", "north"),
    make_coast("C002", "용두암", "sight", "north", photo=True),
    make_coast("C004", "월정리해변", "beach", "east"),
    make_coast("C005", "우도", "island", "east"),
    make_coast("C010", "모슬포항", "port", "west"),
]


def make_sea(taxon: str, region: str, season: str, samples: int, biomass: float | None) -> dict:
    """필드는 schemas.SeaLifeStat 과 같습니다."""
    return {
        "taxon": taxon, "region": region, "season": season, "samples": samples,
        "species_count": samples * 2, "density": 50.0 if taxon == "benthos" else None, "biomass": biomass,
        "top_species": ["소라", "보라성게"] if taxon == "benthos" else ["감태"],
        "catch_species": ["소라", "보라성게"] if taxon == "benthos" else ["감태"], "years": [2020],
        "fish_species": ["옥돔", "갈치"] if taxon == "benthos" else [], "fish_count": 40 if taxon == "benthos" else None,
        "fish_days": 80 if taxon == "benthos" else None,
    }


# 테스트 안에 직접 적은 마을어장 요약 4칸
SEA_LIFE = [
    make_sea("benthos", "east", "spring", 110, 606.9),
    make_sea("benthos", "east", "winter", 9, 223.1),
    make_sea("seaweed", "east", "spring", 124, 1475.4),
    make_sea("seaweed", "north", "summer", 56, None),
]


def make_mission(spot_id: str, age: str, n: int, type_: str, near_water: bool) -> dict:
    """필드는 schemas.Mission 과 같습니다(+ DB 의 sort_order)."""
    return {
        "id": f"{spot_id}-{age}-{n}", "spot_id": spot_id, "age": age, "type": type_,
        "prompt": f"{spot_id} {age} 미션 {n}", "hint": None, "answer": "말" if type_ == "quiz" else None,
        "near_water": near_water, "sort_order": n,
    }


# 테스트 안에 직접 적은 미션 6개 (일부러 순서를 섞어 둡니다 — 순서는 서비스가 정함)
MISSIONS = [
    make_mission("C001", "upper", 1, "photo", False),
    make_mission("C001", "lower", 2, "observe", True),
    make_mission("C001", "lower", 1, "quiz", False),
    make_mission("C001", "preschool", 1, "find", False),
    make_mission("C004", "lower", 1, "observe", True),
    make_mission("C004", "lower", 2, "quiz", False),
]


class FakeRepo:
    def __init__(self):
        self.spots = [dict(spot) for spot in SPOTS]
        self.coast_spots = [dict(spot) for spot in COAST_SPOTS]
        self.sea_life = [dict(cell) for cell in SEA_LIFE]
        self.missions = [dict(m) for m in MISSIONS]

    def list_spots(self, page=1, size=20):
        start = (page - 1) * size
        return self.spots[start : start + size], len(self.spots)

    def get_spot(self, spot_id):
        return next((s for s in self.spots if s["id"] == spot_id), None)

    def list_kid_spots(self, themes):
        return [s for s in self.spots if set(themes) & set(s["theme_tags"]) and s["lat"] is not None]

    def list_indoor_spots(self):
        return [s for s in self.spots if s["indoor"] and s["lat"] is not None]

    def list_coast_spots(self, region=None, kind=None):
        items = [s for s in self.coast_spots if (not region or s["region"] == region) and (not kind or s["kind"] == kind)]
        return items, len(items)

    def get_coast_spot(self, spot_id):
        return next((s for s in self.coast_spots if s["id"] == spot_id), None)

    def list_sea_life(self, taxon=None, region=None, season=None):
        want = {"taxon": taxon, "region": region, "season": season}
        items = [c for c in self.sea_life if all(not v or c[k] == v for k, v in want.items())]
        return items, len(items)

    def list_missions(self, spot_id=None, age=None):
        return [m for m in self.missions if (not spot_id or m["spot_id"] == spot_id) and (not age or m["age"] == age)]
