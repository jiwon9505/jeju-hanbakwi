"""주고받는 자료의 모양. docs/api.md 와 같아야 합니다."""

from datetime import date
from typing import Literal

from pydantic import BaseModel, Field, field_validator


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
    next_cursor: int | None = None
    total: int | None = None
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
    # 트윈쉽스 참고자료 3절의 '주의' · '공식 링크'. 같은 곳이 자료에 있을 때만 있고, 없으면 None (지어내지 않기)
    caution: str | None = None
    official_url: str | None = None
    # 명소 정보 카드(마이그레이션 010). 확인하지 못한 값은 None — 화면이 '검증 필요'와 공식 링크를 보여 줍니다
    address: str | None = None            # 공공 자료(TourAPI)에서 가져온 주소만
    stay_minutes: int | None = None       # 추천 머무는 시간(분). 사실이 아닌 종류별 어림값
    explore_points: list[str] = []        # overview 글에서 뽑은 탐험 포인트
    image_kind: Literal["photo", "illustration", "ai"] | None = None  # image_url 이 실제 사진 · 그림 · AI 이미지 중 무엇인지
    info_source: str | None = None        # 주소 · 운영 정보의 출처
    info_checked_at: str | None = None    # 그 정보를 확인한 날 (YYYY-MM-DD)
    hours: str | None = None              # 운영시간. 해변 · 포구처럼 늘 열린 곳은 None
    fee: str | None = None
    closed_days: str | None = None
    info_status: Literal["확인됨", "검증 필요"] = "검증 필요"
    updated_at: str | None = None         # DB 에 마지막으로 넣은 때 (ISO 8601)


class CoastSpotList(BaseModel):
    items: list[CoastSpot]
    next_cursor: str | None = None
    total: int | None = None
    size: int = 50


class SeaLifeStat(BaseModel):
    """마을어장 생물 조사 요약 한 칸 (분류 × 권역 × 계절)"""

    taxon: str                            # benthos(저서동물) · seaweed(해조류)
    region: str                           # east · west · south · north
    season: str                           # spring · summer · autumn · winter
    samples: int                          # 조사 횟수
    species_count: int                    # 출현종 수 (누적)
    density: float | None = None          # 조사 한 번 평균 개체수 (마리/㎡). 해조류는 null
    biomass: float | None = None          # 조사 한 번 평균 생물량 (g/㎡)
    top_species: list[str] = []           # 계절 대표 생물 (권역 안에서 계절끼리 겹치지 않음, 최대 4개)
    catch_species: list[str] = []         # 그중 수산 생물(어종)
    years: list[int] = []
    fish_species: list[str] = []          # 그 바다에서 잡히는 대표 물고기 (수협 위판 기록, 저서동물 줄에만)
    fish_count: int | None = None         # 위판된 물고기 종 수
    fish_days: int | None = None          # 위판한 날 수


class SeaLifeList(BaseModel):
    items: list[SeaLifeStat]
    total: int


class SeaCondition(BaseModel):
    region: str
    level: Literal["green", "yellow", "red", "unknown"]  # green 도 '안전'이 아니라 '주의해서 가능'
    wave_m: float | None
    wind_ms: float | None
    rain_prob: int | None
    reasons: list[str]                    # wave · wind · rain


class OfficialLink(BaseModel):
    key: str                              # sea_weather · tide (화면이 그 언어 이름으로 보여 줌)
    url: str


class SeaConditions(BaseModel):
    items: list[SeaCondition]
    fetched_at: str | None                # 모두 실패하면 null
    source: str
    source_url: str
    official_links: list[OfficialLink]


class Mission(BaseModel):
    """명소별 · 나이대별 탐험 미션 한 개 (011_missions.sql)"""

    id: str
    spot_id: str
    age: Literal["preschool", "lower", "upper"]
    type: Literal["observe", "find", "quiz", "photo"]
    prompt: str
    hint: str | None
    answer: str | None                    # 관찰 · 사진 미션은 null
    near_water: bool                      # 물가에 가야 함 → 신호등 빨강 · 정보 없음이면 화면이 숨김


class MissionList(BaseModel):
    items: list[Mission]
    total: int


class ClosedSeason(BaseModel):
    """금어기 한 줄 (수산자원관리법 시행령 별표 1)"""

    id: str
    name: str                             # 법령의 이름 (소라 · 전복 …)
    local_name: str | None                # 제주어 이름 (구쟁기)
    group: str                            # benthos(수산 생물) · fish(물고기) · seaweed(해조류)
    start: str                            # "MM-DD"
    end: str                              # "MM-DD" — start 보다 앞이면 다음 해까지
    scope: str                            # jeju(제주 기준 · 제주에만) · all(전국)
    exception_where: str | None           # 기간이 다른 곳 (추자도)
    exception_start: str | None
    exception_end: str | None
    may_change: bool                      # 시·도지사 고시로 기간이 달라질 수 있음


class ClosedSeasonList(BaseModel):
    items: list[ClosedSeason]
    total: int
    law: str                              # 법령 이름과 개정일
    source_url: str


class Meta(BaseModel):
    themes: list[str]
    areas: list[str]
    categories: list[str]
    regions: list[str]                    # 해안 명소 권역
    kinds: list[str]                      # 해안 명소 종류


class KidTripRequest(BaseModel):
    """꼬마 탐험대 일정 짜기 요청 (POST /kid-trip/plan)"""

    message: str = Field(default="", max_length=300)
    days: int = Field(default=2, ge=1, le=3)
    # 나이대: preschool(4~6) · elementary(7~12) · teen(13~18). baby(0~3) · kid · grandparents · friends 는 예전 화면용(지금 화면은 안 보냄)
    companions: Literal["baby", "preschool", "elementary", "teen", "kid", "grandparents", "friends"] | None = None
    start_date: date | None = None
    rainy: bool = False                   # 비 오는 날 코스도 함께 받기 (오늘 바다 신호등이 빨강이면 묻지 않아도 줌)


class ChatTurn(BaseModel):
    """바당이 챗봇의 앞 대화 한 개. user = 사람, model = 바당이"""

    role: Literal["user", "model"]
    text: str = Field(min_length=1, max_length=600)


class BadangChatRequest(BaseModel):
    """바당이 챗봇 요청 (POST /kid-trip/chat)"""

    message: str = Field(min_length=1, max_length=300)
    lang: Literal["ko", "en", "ja", "zh"] = "ko"
    history: list[ChatTurn] = Field(default_factory=list, max_length=6)


class ChatSpot(BaseModel):
    id: str
    name: str
    region: str
    kind: str


class BadangChatReply(BaseModel):
    reply: str                            # 바당이 답. source 가 rule 이면 빈 글(화면이 그 언어로 안내)
    source: Literal["ai", "rule"]
    notes: list[str]                      # ask_official · safety_first · look_only (참고자료 R1 챗봇 3줄)
    spots: list[ChatSpot]                 # 질문 · 답에 나온 해안 명소(DB 에 있는 것만)


class KidTripTravel(BaseModel):
    """앞 곳에서 이 곳까지 이동 어림. 곧은 거리 × 도로 계수 1.4, 평균 시속 35km. 늘 approx(어림)"""

    km: float                             # 곧은 거리
    road_km: float                        # 도로 거리 어림
    minutes: int                          # 5분 단위
    approx: Literal[True] = True


class KidTripItem(BaseModel):
    slot: Literal["morning", "afternoon"]
    spot_id: str
    name: str
    kind: str
    region: str
    kid_tip: str = ""
    travel: KidTripTravel | None = None   # 그날 첫 곳이거나 좌표가 없으면 null


class KidTripLunch(BaseModel):
    """오전 · 오후 사이 점심 — 허니팁 식당(서버 사본 kid_food.py). match: town(같은 동네) · region(같은 권역)"""

    name: str
    dish: str
    query: str                            # 지도 검색어
    area: str
    match: Literal["town", "region"]


class KidTripIndoor(BaseModel):
    """비 · 위험한 날 대신 갈 실내 관광지(/spots 의 id, indoor=true)"""

    spot_id: int
    title: str
    category: str = ""
    km: float
    minutes: int
    approx: Literal[True] = True


class KidTripNearby(BaseModel):
    """그날 해안 명소 가까이 어린이와 갈 만한 관광지(/spots 의 id)"""

    spot_id: int
    title: str
    category: str = ""
    indoor: bool = False
    km: float


class KidTripDay(BaseModel):
    day: int
    date: str | None = None
    region: str
    items: list[KidTripItem]
    lunch: list[KidTripLunch] = []
    nearby: list[KidTripNearby] = []
    sea_level: Literal["green", "yellow", "red", "unknown"] | None = None   # 오늘인 날만
    rainy_course: list[KidTripIndoor] | None = None                          # 비 · 빨강일 때만(빈 목록 = 가까운 실내 없음)


class KidTripPlan(BaseModel):
    days: list[KidTripDay]
    notes: list[str]                      # easy_walk · boat · cold_sea · missing · rest · sea_red · sea_unknown · no_indoor · ask_official · safety_first · look_only (화면이 그 언어로 바꿔 보여 줌)
    mentioned: list[str]                  # 글에서 알아들은 명소 이름


# ---------------------------------------------------------------- 로그인 · 관리자


class User(BaseModel):
    id: str
    email: str | None = None


class Me(User):
    """GET /me 응답. 화면이 관리자 메뉴와 이용 정지 안내를 보여 줄지 정하는 데 씁니다."""

    is_admin: bool = False
    suspended: bool = False


class AdminUser(BaseModel):
    id: str
    email: str | None = None
    suspended: bool
    created_at: str
    favorite_count: int
    trip_count: int


class AdminUserPage(BaseModel):
    items: list[AdminUser]
    next_cursor: int | None = None


class AdminUserPatch(BaseModel):
    suspended: bool


class AdminSpot(Spot):
    hidden: bool = False
    source: str = ""


class AdminSpotPage(BaseModel):
    items: list[AdminSpot]
    next_cursor: int | None = None
    total: int | None = None


# 사진 주소: 바깥 사진(https://...) 이거나, 서버의 사진 폴더 안 파일(/photos/S001.jpg)만 허용합니다.
PHOTO_URL = r"^(https://\S+|/photos/[\w-]+(/[\w-]+)*\.(jpg|jpeg|png|webp))$"


def _clean_title(value: str | None) -> str | None:
    if value is None:
        return None
    stripped = value.strip()
    if not stripped:
        raise ValueError("제목은 비어 있을 수 없습니다.")
    return stripped


class SpotCreate(BaseModel):
    title: str = Field(min_length=1, max_length=60)
    category: str
    area: str
    address: str = Field(default="", max_length=120)
    one_liner: str = Field(default="", max_length=120)
    overview: str = Field(default="", max_length=2000)
    theme_tags: list[str] = Field(default_factory=list, max_length=5)
    indoor: bool = False
    lat: float | None = Field(default=None, ge=32.5, le=34.5)    # 제주 범위만 허용
    lng: float | None = Field(default=None, ge=125.5, le=127.5)
    image_url: str | None = Field(default=None, max_length=300, pattern=PHOTO_URL)
    image_credit: str | None = Field(default=None, max_length=200)
    image_source_url: str | None = Field(default=None, max_length=300, pattern=r"^https://\S+$")

    @field_validator("title")
    @classmethod
    def check_title(cls, value: str) -> str:
        cleaned = _clean_title(value)
        assert cleaned is not None
        return cleaned


class SpotPatch(BaseModel):
    """보낸 칸만 고칩니다. 숨김(hidden)과 좌표(lat · lng)도 여기서 함께 고칠 수 있습니다."""

    title: str | None = Field(default=None, min_length=1, max_length=60)
    category: str | None = None
    area: str | None = None
    address: str | None = Field(default=None, max_length=120)
    one_liner: str | None = Field(default=None, max_length=120)
    overview: str | None = Field(default=None, max_length=2000)
    theme_tags: list[str] | None = Field(default=None, max_length=5)
    indoor: bool | None = None
    hidden: bool | None = None
    lat: float | None = Field(default=None, ge=32.5, le=34.5)
    lng: float | None = Field(default=None, ge=125.5, le=127.5)
    image_url: str | None = Field(default=None, max_length=300, pattern=PHOTO_URL)
    image_credit: str | None = Field(default=None, max_length=200)
    image_source_url: str | None = Field(default=None, max_length=300, pattern=r"^(https://\S+)?$")

    @field_validator("title")
    @classmethod
    def check_title(cls, value: str | None) -> str | None:
        return _clean_title(value)


class AdminCoastSpot(CoastSpot):
    hidden: bool = False


class AdminCoastSpotPage(BaseModel):
    items: list[AdminCoastSpot]
    next_cursor: str | None = None
    total: int | None = None


class CoastSpotCreate(BaseModel):
    name: str = Field(min_length=1, max_length=60)
    kind: str
    region: str
    area: str = Field(default="", max_length=80)
    lat: float | None = Field(default=None, ge=32.5, le=34.5)
    lng: float | None = Field(default=None, ge=125.5, le=127.5)
    overview: str = Field(default="", max_length=1000)
    kid_tip: str = Field(default="", max_length=300)
    caution: str | None = Field(default=None, max_length=300)
    official_url: str | None = Field(default=None, max_length=300, pattern=r"^https://\S+$")

    @field_validator("name")
    @classmethod
    def check_name(cls, value: str) -> str:
        cleaned = _clean_title(value)
        assert cleaned is not None
        return cleaned


class CoastSpotPatch(BaseModel):
    """보낸 칸만 고칩니다. caution · official_url 은 빈 글자("")로 보내면 비워집니다."""

    name: str | None = Field(default=None, min_length=1, max_length=60)
    kind: str | None = None
    region: str | None = None
    area: str | None = Field(default=None, max_length=80)
    lat: float | None = Field(default=None, ge=32.5, le=34.5)
    lng: float | None = Field(default=None, ge=125.5, le=127.5)
    overview: str | None = Field(default=None, max_length=1000)
    kid_tip: str | None = Field(default=None, max_length=300)
    caution: str | None = Field(default=None, max_length=300)
    official_url: str | None = Field(default=None, max_length=300, pattern=r"^(https://\S+)?$")
    hidden: bool | None = None

    @field_validator("name")
    @classmethod
    def check_name(cls, value: str | None) -> str | None:
        return _clean_title(value)


# ---------------------------------------------------------------- 관리자 AI 비서


class AdminAiPlanRequest(BaseModel):
    instruction: str = Field(min_length=1, max_length=500)
    target: Literal["coast", "spot", "auto"] = "auto"

    @field_validator("instruction")
    @classmethod
    def check_instruction(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("요청 내용을 입력해 주세요.")
        return cleaned


class AdminAiAction(BaseModel):
    target: Literal["coast", "spot"]
    op: Literal["create", "update", "hide", "unhide"]
    spot_id: str | int | None = None
    label: str
    reason: str = ""
    payload: dict


class AdminAiPlanReply(BaseModel):
    source: Literal["ai", "rule"]
    summary: str
    actions: list[AdminAiAction] = Field(default_factory=list)
