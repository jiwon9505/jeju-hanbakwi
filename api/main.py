"""서버의 시작점. 앱을 만들고, 주소 묶음(라우터)을 끼웁니다.

실행:  uvicorn main:app --reload        (api 폴더에서)
확인:  http://localhost:8000/docs       (주소를 직접 눌러 볼 수 있는 화면)

구조 (자세한 설명은 docs/architecture.md)
  routers/   주소 — 요청을 받아 넘기고 결과를 돌려주기만 합니다
  repo.py    DB — 다른 파일은 DB 를 직접 만지지 않고 여기 함수만 부릅니다
  deps.py    주소들이 함께 쓰는 "주입할 것"
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from routers import admin, badang_chat, closed_seasons, coast, kid_trip, me, missions, sea_conditions, sea_life, spots, system

app = FastAPI(title="제주 한 바퀴 API", version="1.1.0")

# 다른 주소의 화면(웹·앱)이 이 서버를 부를 수 있게 허락합니다.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    # 개발 중에는 localhost 의 어떤 포트든 허용 (Flutter 웹은 실행할 때마다 포트가 바뀝니다)
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_methods=["*"],
    allow_headers=["*"],
)

# 주소 묶음을 끼웁니다. 새 주소 묶음을 만들면 여기에 한 줄 더합니다.
app.include_router(system.router)   # /health
app.include_router(spots.router)    # /meta, /spots
app.include_router(coast.router)    # /coast-spots (꼬마 탐험대 해안 명소)
app.include_router(sea_life.router) # /sea-life (마을어장 생물 조사 요약)
app.include_router(sea_conditions.router)  # /sea-conditions (오늘의 바다 신호등 — Open-Meteo)
app.include_router(missions.router)  # /missions (명소별 · 나이대별 탐험 미션)
app.include_router(closed_seasons.router)  # /closed-seasons (금어기 퀴즈)
app.include_router(kid_trip.router)  # /kid-trip/plan (바당이 플래너 — 해안 명소로 일정 짜기)
app.include_router(badang_chat.router)  # /kid-trip/chat (바당이 챗봇 — Gemini)
app.include_router(me.router)  # /me (로그인 사용자 · 관리자 여부)
app.include_router(admin.router)  # /admin/* (관리자 사용자 · 여행지 관리)
