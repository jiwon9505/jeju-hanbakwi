"""주고받는 자료의 모양. docs/api.md 와 같아야 합니다."""

from pydantic import BaseModel, Field


class Spot(BaseModel):
    id: int
    title: str
    category: str
    area: str
    address: str = ""
    lat: float | None = None
    lng: float | None = None
    image_url: str | None = None
    image_credit: str | None = None       # 사진 출처 표시 (저작자 · 라이선스)
    image_source_url: str | None = None   # 사진 원본 설명 쪽 주소
    overview: str = ""
    one_liner: str = ""
    theme_tags: list[str] = []
    indoor: bool = False


class SpotList(BaseModel):
    items: list[Spot]
    total: int
    page: int
    size: int


class CoastSpot(BaseModel):
    """꼬마 탐험대 해안 명소. 관광지(Spot)와 칸이 달라 따로 둡니다."""

    id: str                               # 'C001' 처럼 글자 번호
    name: str
    kind: str                             # beach · sight · port · island
    region: str                           # east · west · south · north
    area: str = ""
    lat: float | None = None
    lng: float | None = None
    overview: str = ""
    kid_tip: str = ""                     # 아이와 갈 때 지킬 것 한 줄
    image_url: str | None = None
    image_credit: str | None = None
    image_license: str | None = None
    image_source_url: str | None = None


class CoastSpotList(BaseModel):
    items: list[CoastSpot]
    total: int


class Meta(BaseModel):
    themes: list[str]
    areas: list[str]
    categories: list[str]
    regions: list[str]                    # 해안 명소 권역
    kinds: list[str]                      # 해안 명소 종류
