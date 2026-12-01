"""금어기(포획·채취 금지 기간) — 바닷속 친구 달력의 '언제 잡으면 안 될까?' 퀴즈 자료.

출처: 수산자원관리법 시행령 [별표 1] 「수산자원의 포획·채취 금지 기간·구역 및 수심」
(2026. 6. 23. 개정, 국가법령정보센터에서 읽음). 법령 글을 그대로 옮기고, 지어내지 않습니다.

고른 기준
- 제주 바다(마을어장 조사 · 수협 위판)에 나오는 친구만.
- 어업 종류 · 위도 · 장관 고시처럼 조건이 복잡해 어린이에게 한 줄로 말할 수 없는 것(갈치 · 참조기 · 꽃게 등)은 뺐습니다.
- 시·도지사가 따로 고시하면 기간이 달라질 수 있는 것은 may_change=True 로 표시해 화면에 알립니다.

날짜는 "MM-DD". 끝 날짜가 시작보다 앞이면 다음 해로 넘어가는 기간입니다(예: 11-01 ~ 03-31).
"""

LAW_NAME = "수산자원관리법 시행령 [별표 1] (2026. 6. 23. 개정)"
LAW_URL = "https://www.law.go.kr/법령/수산자원관리법시행령"

GROUPS = ["benthos", "fish", "seaweed"]

CLOSED_SEASONS: list[dict] = [
    # ---- 수산 생물(바닥에 사는 친구) ----
    {"id": "sora", "name": "소라", "local_name": "구쟁기", "group": "benthos", "start": "06-01", "end": "08-31",
     "scope": "jeju", "exception_where": "추자도", "exception_start": "07-01", "exception_end": "08-31", "may_change": False},
    {"id": "abalone", "name": "전복", "local_name": None, "group": "benthos", "start": "10-01", "end": "12-31",
     "scope": "jeju", "exception_where": None, "exception_start": None, "exception_end": None, "may_change": False},
    {"id": "obunjagi", "name": "오분자기", "local_name": None, "group": "benthos", "start": "07-01", "end": "08-31",
     "scope": "jeju", "exception_where": None, "exception_start": None, "exception_end": None, "may_change": False},
    {"id": "sea_cucumber", "name": "해삼", "local_name": None, "group": "benthos", "start": "07-01", "end": "07-31",
     "scope": "all", "exception_where": None, "exception_start": None, "exception_end": None, "may_change": False},
    {"id": "octopus", "name": "참문어", "local_name": None, "group": "benthos", "start": "05-16", "end": "06-30",
     "scope": "all", "exception_where": None, "exception_start": None, "exception_end": None, "may_change": True},
    # ---- 물고기 ----
    {"id": "tilefish", "name": "옥돔", "local_name": None, "group": "fish", "start": "07-21", "end": "08-20",
     "scope": "all", "exception_where": None, "exception_start": None, "exception_end": None, "may_change": False},
    {"id": "black_seabream", "name": "감성돔", "local_name": None, "group": "fish", "start": "05-01", "end": "05-31",
     "scope": "all", "exception_where": None, "exception_start": None, "exception_end": None, "may_change": False},
    {"id": "spanish_mackerel", "name": "삼치", "local_name": None, "group": "fish", "start": "05-01", "end": "05-31",
     "scope": "all", "exception_where": None, "exception_start": None, "exception_end": None, "may_change": False},
    # ---- 해조류 ----
    {"id": "wide_wakame", "name": "넓미역", "local_name": None, "group": "seaweed", "start": "09-01", "end": "11-30",
     "scope": "jeju", "exception_where": None, "exception_start": None, "exception_end": None, "may_change": True},
    {"id": "agar_weed", "name": "우뭇가사리", "local_name": None, "group": "seaweed", "start": "11-01", "end": "03-31",
     "scope": "all", "exception_where": None, "exception_start": None, "exception_end": None, "may_change": False},
    {"id": "hijiki", "name": "톳", "local_name": None, "group": "seaweed", "start": "10-01", "end": "01-31",
     "scope": "all", "exception_where": None, "exception_start": None, "exception_end": None, "may_change": False},
]


def list_closed_seasons(group: str | None = None) -> list[dict]:
    """금어기 목록. group(benthos · fish · seaweed)을 주면 그 무리만."""
    return [c for c in CLOSED_SEASONS if group is None or c["group"] == group]
