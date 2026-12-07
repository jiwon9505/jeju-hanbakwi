"""화면과 서버가 함께 쓰는 선택지.

내 주제로 바꿀 때 가장 먼저 고치는 파일입니다.
"""

THEMES = ["바다", "오름", "숲", "폭포", "박물관", "체험", "카페", "시장", "역사", "아이와", "사진", "드라이브"]

AREAS = ["제주시", "서귀포시", "동부", "서부"]

CATEGORIES = ["관광지", "문화시설", "축제", "레포츠", "쇼핑", "음식점"]

# ---------- 꼬마 탐험대: 해안 명소(/coast-spots) ----------
# 권역은 화면 탭 순서(동 → 서 → 남 → 북)대로 적습니다. DB 의 check 조건(003_coast_spots.sql)과 같아야 합니다.
REGIONS = ["east", "west", "south", "north"]

KINDS = ["beach", "sight", "port", "island"]

# ---------- 마을어장 생물 조사 요약(/sea-life) ----------
# 저서동물(전복·소라·성게 같은 수산 생물) · 해조류. DB 의 check 조건(004_sea_life.sql)과 같아야 합니다.
TAXA = ["benthos", "seaweed"]

SEASONS = ["spring", "summer", "autumn", "winter"]

# ---------- 탐험 미션(/missions) ----------
# 나이대: 유아(4~6) · 초등 저학년(7~9) · 초등 고학년(10~12). DB 의 check 조건(011_missions.sql)과 같아야 합니다.
AGES = ["preschool", "lower", "upper"]

MISSION_TYPES = ["observe", "find", "quiz", "photo"]
