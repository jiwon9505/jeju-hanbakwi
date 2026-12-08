# API 명세 — 제주 한 바퀴

웹(Next.js)과 앱(Flutter)이 함께 쓰는 약속입니다. 서버(FastAPI)는 이 문서대로 응답합니다.

- 로컬 주소: `http://localhost:8000` (안드로이드 에뮬레이터에서는 `http://10.0.2.2:8000`)
- 직접 눌러 보기: `http://localhost:8000/docs`
- 모든 응답은 JSON, 오류는 `{ "detail": "설명" }`
- 로그인이 필요한 주소는 `Authorization: Bearer <Supabase 액세스 토큰>` 헤더가 있어야 하고, 없거나 틀리면 `401`
- 목록을 나눠 주는 주소(`/spots`, `/coast-spots`, `/admin/users`, `/admin/spots`, `/admin/coast-spots`)는 **커서 방식**을 씁니다 → 아래 "목록을 나눠 받기"

## 자료 모양

### Spot (관광지)

```json
{
  "id": 1,
  "title": "성산일출봉",
  "category": "관광지",
  "area": "동부",
  "address": "제주특별자치도 서귀포시 성산읍 일출로 284-12",
  "lat": 33.4581,
  "lng": 126.9426,
  "image_url": null,
  "image_credit": null,
  "image_source_url": null,
  "overview": "긴 소개 글",
  "one_liner": "한 줄 소개",
  "theme_tags": ["오름", "바다", "사진"],
  "indoor": false
}
```

- `image_url` 은 `null` 일 수 있습니다(화면은 대체 그림을 보여 줍니다). 값이 있으면 항상 `http` 로 시작하는 완성된 주소입니다. 우리 서버에 있는 사진은 요청이 들어온 서버 주소가 앞에 붙어 옵니다(예: `http://localhost:8000/photos/S001.jpg`, 에뮬레이터에서는 `http://10.0.2.2:8000/photos/S001.jpg`).
- `image_credit` 은 사진의 저작자와 라이선스입니다(예: `"홍길동 · CC BY-SA 4.0"`). 값이 있으면 **상세 화면의 사진 아래에 반드시 보여 줍니다.** `image_source_url` 이 있으면 그 글자를 원본 쪽으로 가는 링크로 만듭니다. 둘 다 `null` 일 수 있습니다.
- `category`: 관광지 · 문화시설 · 축제 · 레포츠 · 쇼핑 · 음식점
- `area`: 제주시 · 서귀포시 · 동부 · 서부

### CoastSpot (해안 명소 — 꼬마 탐험대)

아이와 함께 가는 제주 바닷가 명소입니다. `Spot` 과 따로 둔 이유: 공공데이터에는 포구·항·해안 명소를 한데 모은 자료가 없어 직접 만든 자료이고, 아이와 지킬 것(`kid_tip`)처럼 이 주제에만 있는 칸이 있기 때문입니다.

```json
{
  "id": "C002",
  "name": "용두암",
  "kind": "sight",
  "region": "north",
  "area": "제주시 용담이동",
  "lat": 33.5163,
  "lng": 126.512,
  "overview": "용이 머리를 든 모양의 바위입니다.",
  "kid_tip": "바위 위로 올라가지 말고 난간 안에서 봐요.",
  "image_url": "/coast/C002.svg",
  "image_credit": "직접 그린 그림",
  "image_license": "CC0",
  "image_source_url": "/coast/C002.svg",
  "caution": null,
  "official_url": null,
  "address": null,
  "stay_minutes": 60,
  "explore_points": ["용 머리 모양 바위"],
  "image_kind": "illustration",
  "info_source": null,
  "info_checked_at": null,
  "hours": null,
  "fee": null,
  "closed_days": null,
  "info_status": "검증 필요",
  "updated_at": "2026-12-07T00:00:00+00:00"
}
```

- `id`: `C001` 처럼 글자로 된 번호입니다.
- `kind`: `beach`(해변) · `sight`(명소) · `port`(포구·항) · `island`(섬)
- `region`: `east` · `west` · `south` · `north` (화면 탭 순서도 동 → 서 → 남 → 북)
- 사진 네 칸(`image_url`, `image_credit`, `image_license`, `image_source_url`)은 모두 `null` 일 수 있습니다. 화면은 **네 칸이 다 있을 때만** 사진을 보여 주고, 출처를 사진 아래에 함께 적습니다.
- 지금 26곳은 모두 ② 직접 그린 그림입니다. 주소 모양은 두 가지가 될 수 있습니다. ① 위키미디어의 저작권 없는 사진: `https://upload.wikimedia.org/...` 완성된 주소. ② 직접 그린 그림: `/coast/C001.svg` 처럼 `/` 로 시작하는 상대 경로이고, 파일은 **웹의 `web/public/coast/`** 에 있어 웹 주소 기준으로 열립니다(`image_credit` 은 `"직접 그린 그림"`, `image_license` 는 `"CC0"`, `image_source_url` 도 같은 상대 경로).
  앱(Flutter)은 같은 파일을 `app/assets/coast/` 에 함께 넣어 두고(`app/tool/export_web_content.mjs` 가 복사), `/` 로 시작하는 주소는 그 파일로 엽니다.
- `caution`, `official_url`: 트윈쉽스 참고자료(R1) 3절 「해안 장소 목록」의 **주의** 한 줄과 **공식 링크** 하나입니다. 참고자료에 **정확히 같은 곳이 있을 때만** 채우고, 없으면 둘 다 `null` 입니다(지어내지 않음). 운항·개방 여부 같은 바뀌는 정보는 적지 않고 링크로 보냅니다. `caution` 은 한국어뿐입니다.
  같은 곳 14곳: C001↔X05 · C005↔E01(도항선) · C006↔E11 · C009↔S05 · C011↔N07 · C014↔N05(테우) · C018↔S07 · C019↔S06 · C020↔S01(여객선) · C022↔W04 · C023↔E19(김녕항) · C024↔N11(위미항) · C025↔X04(도두항) · C026↔S11(사계항). (도두봉 C021 과 도두항 C025 는 별도 장소)
- 명소 정보 카드 칸(마이그레이션 010). **모두 `null` 일 수 있고, 확인하지 못한 값은 지어내지 않고 `null` 로 둡니다.**
  - `address`: 도로명 · 지번 주소. 공공 자료(TourAPI, 서버 도구 `api/tools/fetch_coast_address.py`)에서 가져온 것만 넣고, 어디서 언제 가져왔는지 `info_source` · `info_checked_at` 에 남깁니다.
  - `stay_minutes`: **추천** 머무는 시간(분). 사실 정보가 아니라 종류별 어림값(해변 90 · 명소 60 · 포구 40 · 섬 120)입니다. 화면은 "추천"이라고 함께 씁니다.
  - `explore_points`: 탐험 포인트 2~3개(한국어). 그 명소의 `overview` 글에 있는 것만 뽑았습니다.
  - `image_kind`: `image_url` 이 무엇인지 — `photo`(실제 사진) · `illustration`(그림) · `ai`(AI 이미지). 지금 26곳은 모두 `illustration`. 웹 · 앱이 AI 실사화 이미지를 대신 보여 줄 때는 화면이 `AI 이미지` 배지를 붙입니다.
  - `hours` · `fee` · `closed_days`: 운영시간 · 요금 · 쉬는 날. 공식 자료로 확인한 것만 넣습니다. 해변 · 포구처럼 운영시간이 없는 곳은 `null` 이고, 화면은 "상시 개방 — 출입 통제는 공식 안내 확인"이라고 씁니다.
  - `info_status`: `확인됨` 또는 `검증 필요`(기본). `검증 필요` 면 화면은 값을 사실처럼 보이지 않고 `official_url` 로 보냅니다.
  - `updated_at`: 그 줄을 DB 에 마지막으로 넣은 때(ISO 8601).

### Itinerary (일정)

```json
[
  {
    "day": 1,
    "date": "2026-12-01",
    "weather": "비",
    "items": [
      { "time": "오전", "spot_id": 12, "title": "아쿠아플라넷 제주", "reason": "비가 와도 즐길 수 있는 실내 코스" }
    ]
  }
]
```

- `time`: 오전 · 점심 · 오후 · 저녁
- `date`, `weather` 는 `null` 일 수 있습니다.

## 목록을 나눠 받기 — 커서 페이징

관광지 · 해안 명소 · 사용자처럼 건수가 늘어나는 목록 주소(`/spots`, `/coast-spots`, `/admin/users`, `/admin/spots`, `/admin/coast-spots`)는 커서 방식으로 나눠 줍니다.

| 쿼리 | 뜻 |
|---|---|
| `size` | 한 번에 받을 개수(1~50) |
| `cursor` | 앞 응답의 `next_cursor`(숫자 또는 `C005` 같은 글자 ID). 처음에는 보내지 않습니다 |

응답에는 `items` 와 `next_cursor` 가 있습니다. `next_cursor` 가 `null` 이면 끝입니다. 숫자면 그 값을 `cursor` 에 넣어 다시 부르면 이어지는 묶음이 옵니다. `total` 은 첫 묶음(`cursor` 없음)에서만 내려오고, 이어지는 묶음에서는 `null` 입니다.

```text
GET /spots?size=20            → { "items": [1번 ~ 20번], "next_cursor": 20, "total": 68, "size": 20 }
GET /spots?size=20&cursor=20  → { "items": [21번 ~ 40번], "next_cursor": 40, "total": null, "size": 20 }
...
GET /spots?size=20&cursor=60  → { "items": [61번 ~ 68번], "next_cursor": null, "total": null, "size": 20 }
```

## 주소 목록

| 방법 | 주소 | 로그인 | 설명 |
|---|---|---|---|
| GET | `/health` | - | `{ "status": "ok" }` |
| GET | `/meta` | - | 화면에서 쓰는 선택지 |
| GET | `/spots` | - | 관광지 목록 |
| GET | `/spots/{id}` | - | 관광지 한 곳 (없으면 404) |
| GET | `/coast-spots` | - | 해안 명소 목록 (꼬마 탐험대) |
| GET | `/coast-spots/{id}` | - | 해안 명소 한 곳 (없으면 404) |
| POST | `/kid-trip/plan` | - | 꼬마 탐험대 일정 짜기 (해안 명소로, 규칙 방식) |
| POST | `/kid-trip/chat` | - | 바당이 챗봇 (Gemini, 키 없음 · 실패면 규칙 안내 문장) |
| GET | `/sea-life` | - | 마을어장 생물 조사 요약 (권역 × 계절) |
| GET | `/closed-seasons` | - | 금어기(포획 · 채취 금지 기간) — 금어기 퀴즈 |
| GET | `/sea-conditions` | - | 오늘의 바다 신호등 — 권역별 파도 · 바람 · 비 (Open-Meteo, 참고용) |
| GET | `/missions` | - | 명소별 · 나이대별 탐험 미션 (꼬마 탐험대) |
| GET | `/me` | 필요 | 로그인한 사용자 |
| GET | `/admin/users` | 관리자 | 사용자 목록(찜 수 · 일정 수, 커서 페이징) |
| PATCH | `/admin/users/{id}` | 관리자 | 이용 정지 / 해제 |
| GET | `/admin/spots` | 관리자 | 여행지 목록(숨긴 곳 포함, 커서 페이징) |
| POST | `/admin/spots` | 관리자 | 여행지 추가 |
| PATCH | `/admin/spots/{id}` | 관리자 | 여행지 수정 · 숨김 / 다시 보이기 |
| GET | `/admin/coast-spots` | 관리자 | 꼬마 탐험대 해안 명소 목록(숨긴 곳 포함 · 검색 · 커서 페이징) |
| POST | `/admin/coast-spots` | 관리자 | 해안 명소 추가 |
| PATCH | `/admin/coast-spots/{id}` | 관리자 | 해안 명소 수정(주의 · 공식 링크 · 아이 팁) · 숨김 / 다시 보이기 |
| POST | `/admin/ai/plan` | 관리자 | AI 관리자 비서 — 자연어 명령으로 추가 · 수정 · 숨김 초안 생성 (Gemini, 키 없으면 규칙 초안) |

**계획 — 아직 코드(`api/routers`)에 없는 주소.** 예전 '제주 한 바퀴' 설계에서 적어 둔 것으로, 지금 서버는 이 주소에 404 를 돌려줍니다. 바다 날씨는 `/sea-conditions` 가 대신합니다. 로그인해서 쓰는 기능(찜 · 일정 저장 · AI 일정 짜기)은 아직 만들지 않았고, 지금 로그인 주소는 `GET /me` 하나뿐입니다. `/status` 대신 `/health` 와 `/coast-spots`(DB 가 닿으면 26곳)로 확인합니다. 웹(`lib/api.ts`) · 앱(`api_client.dart`)도 이 주소들을 부르지 않습니다. 아래 설명 칸에도 제목에 '(계획)'을 붙였습니다. 만들게 되면 이 표에서 위 표로 옮깁니다.

| 방법 | 주소 | 로그인 | 설명 |
|---|---|---|---|
| GET | `/status` | - | 무엇이 연결됐는지 (운영 확인용) |
| GET | `/weather` | - | 제주시·서귀포시 오늘부터 4일 날씨 |
| POST | `/agent/plan` | - | AI 일정 짜기 |
| GET | `/me/favorites` | 필요 | 찜한 관광지 목록 |
| POST | `/me/favorites` | 필요 | 찜 추가 |
| DELETE | `/me/favorites/{spot_id}` | 필요 | 찜 삭제 |
| GET | `/me/trips` | 필요 | 저장한 일정 목록 |
| POST | `/me/trips` | 필요 | 일정 저장 |
| DELETE | `/me/trips/{id}` | 필요 | 일정 삭제 |

### GET /health

서버가 켜져 있는지만 봅니다(DB 는 보지 않음). 배포 서비스가 주기적으로 부르는 용도입니다.

```json
{ "status": "ok" }
```

### GET /status (계획 — 아직 없음)

배포한 뒤 문제가 생기면 가장 먼저 여는 주소입니다. 키 값은 나오지 않고 "있다/없다"만 나옵니다.

```json
{ "database": "ok", "spots": 68, "ai": "ai", "login": "on", "photos": 55 }
```

- `database`: `ok` 또는 `error`(DB 주소·키가 틀렸거나 테이블이 없음). `error` 면 `spots` 는 `null`.
- `spots`: 관광지 수. `0` 이면 데이터를 아직 넣지 않은 것.
- `ai`: `ai`(AI 키가 있어 AI 로 일정을 짬) 또는 `rule`(키가 없어 규칙으로만 짬).
- `login`: `on` 또는 `off`(Supabase 설정이 비어 있음).
- `photos`: 서버에 들어 있는 사진 수.

### GET /meta

```json
{
  "themes": ["바다", "오름", "숲", "폭포", "박물관", "체험", "카페", "시장", "역사", "아이와", "사진", "드라이브"],
  "areas": ["제주시", "서귀포시", "동부", "서부"],
  "categories": ["관광지", "문화시설", "축제", "레포츠", "쇼핑", "음식점"],
  "regions": ["east", "west", "south", "north"],
  "kinds": ["beach", "sight", "port", "island"]
}
```

- `regions`, `kinds` 는 해안 명소(`/coast-spots`)의 선택지입니다.

### GET /spots

쿼리(모두 선택):

| 이름 | 예 | 뜻 |
|---|---|---|
| `q` | `폭포` | 이름·한 줄 소개에서 찾기 |
| `theme` | `바다` | 테마 태그 하나 |
| `area` | `동부` | 지역 |
| `category` | `관광지` | 분류 |
| `indoor` | `true` / `false` | 실내 / 실외 |
| `cursor` | `20` | 앞 응답의 `next_cursor`(처음에는 보내지 않음) |
| `size` | `20` | 한 번에 받을 개수(1~50, 기본 20) |

응답:

```json
{ "items": [ Spot, ... ], "next_cursor": 20, "total": 42, "size": 20 }
```

- 번호(`id`)가 작은 순으로 옵니다. `next_cursor` 가 `null` 이면 끝입니다.
- `total` 은 첫 묶음(`cursor` 없음)에서만 오고, 이어지는 묶음에서는 `null` 입니다.
- 관리자가 숨긴 곳(`hidden: true`)은 일반 목록(`/spots`)과 상세(`/spots/{id}` → `404`)에서 보이지 않습니다.

### GET /spots/{id}

관광지 한 곳 → `Spot`. 없는 번호이거나 관리자가 숨긴 곳이면 `404` `{ "detail": "관광지를 찾을 수 없습니다." }`.

### GET /coast-spots

해안 명소 목록을 `id` 순서로 커서 방식으로 나눠 줍니다. 관리자가 숨긴 명소는 나오지 않습니다.
기존 웹·앱 호환을 위해 `size` 기본값은 `50`(1~50)입니다.

쿼리(모두 선택):

| 이름 | 예 | 뜻 |
|---|---|---|
| `q` | `해수욕장` | 이름 · 동네 · 소개에서 찾기(최대 50자) |
| `region` | `east` | 권역 (`east` · `west` · `south` · `north`) |
| `kind` | `beach` | 종류 (`beach` · `sight` · `port` · `island`) |
| `cursor` | `C005` | 앞 응답의 `next_cursor`(처음에는 보내지 않음) |
| `size` | `50` | 한 번에 받을 개수(1~50, 기본 50) |

목록에 없는 값을 넣거나 `size` 가 1~50 을 벗어나면 `422` 입니다.

응답:

```json
{ "items": [ CoastSpot, ... ], "next_cursor": "C005", "total": 22, "size": 50 }
```

- `total` 은 첫 묶음(`cursor` 없음)에서만 오고, 이어지는 묶음에서는 `null` 입니다.

### GET /coast-spots/{id}

`CoastSpot` 하나. 없거나 관리자가 숨긴 명소면 `404`.

### POST /kid-trip/plan

꼬마 탐험대 화면의 '바당이 플래너'가 부릅니다. 해안 명소(`/coast-spots`)만으로 아이와 다닐 일정을 짭니다.
AI 를 쓰지 않는 **규칙 방식**이라 키가 없어도 늘 같은 답이 나옵니다. DB 에 있는 명소만 넣습니다.

요청:

```json
{ "message": "아기랑 해수욕장 가고 싶어요, 서쪽 숙소", "days": 2, "companions": "preschool", "start_date": "2027-07-20", "rainy": false }
```

- `message` 선택(0~300자). 글에서 알아듣는 것: 명소 이름(먼저 넣음), 권역(동쪽 · 서쪽 · 남쪽 · 북쪽, 애월 · 성산 · 중문 · 공항 같은 동네), 해수욕장 · 물놀이(해변 먼저), 배 · 섬(섬 먼저), 걷기 싫음 · 유모차(계단 많은 곳 빼기).
- `days` 1~3(기본 2). `companions` 선택(나이대): `preschool`(유치원생 4~6세) · `elementary`(초등학생 7~12세) · `teen`(중 · 고등학생 13~18세). 화면(웹 · 앱)은 2026-12-07 부터 0~3세(`baby`)를 보내지 않아요 — 칩은 머리말 나이대(유아 · 초등 저학년 · 초등 고학년)와 같은 값에 중고등학생을 더한 것이고, 저학년 · 고학년은 `elementary` 로 보냅니다. 예전 화면을 위해 `baby` · `kid` · `grandparents` · `friends` 도 그대로 받아요(`baby` · `grandparents` 는 걷기 쉬운 곳 위주). `start_date` 선택(`YYYY-MM-DD`). `rainy` 선택(기본 `false`) — `true` 면 날마다 '비 오는 날 코스'(`rainy_course`)도 함께 돌려줘요.

응답:

```json
{
  "days": [
    {
      "day": 1,
      "date": "2027-07-20",
      "region": "west",
      "items": [
        { "slot": "morning", "spot_id": "C017", "name": "협재해수욕장", "kind": "beach", "region": "west", "kid_tip": "해파리가 보이면 …", "travel": null },
        { "slot": "afternoon", "spot_id": "C015", "name": "한담해안산책로", "kind": "sight", "region": "west", "kid_tip": "…",
          "travel": { "km": 9.1, "road_km": 12.7, "minutes": 20, "approx": true } }
      ],
      "lunch": [
        { "name": "애월연어", "dish": "초밥", "query": "애월연어 애월", "area": "제주시 애월읍 유수암리", "match": "town" }
      ],
      "nearby": [
        { "spot_id": 6, "title": "아쿠아플라넷 제주", "category": "문화시설", "indoor": true, "km": 1.8 }
      ],
      "sea_level": null,
      "rainy_course": null
    }
  ],
  "notes": ["easy_walk"],
  "mentioned": ["협재해수욕장"]
}
```

- `notes` 값: `easy_walk`(걷기 쉬운 곳 위주) · `boat`(배 타는 곳) · `cold_sea`(추운 달 바다) · `missing`(말한 곳을 다 못 넣음),
  그리고 참고자료(트윈쉽스 R1) 챗봇 3줄을 따르는 답 — 글에 이런 질문이 있으면 **추측해서 답하지 않고** 이 표시만 붙여요.
  - `ask_official`: 운항 · 배 뜨는지 · 결항 · 요금 · 개방(운영 시간) 질문 → "공식 링크에서 확인하세요" + 링크(화면).
  - `safety_first`: 안전 · 건강(멀미 포함) · 법규 질문 → 일반 정보만, "현장 안내와 전문가 확인이 우선".
  - `look_only`: 해녀 작업장 · 마을어장 · 보호구역 · 채취 질문 → "보기만 하고 들어가거나 채취하지 않기".

- `nearby`: 그날 간 해안 명소 가까이(12km 안)에 있는 **어린이와 갈 만한 곳** 최대 2곳, 가까운 순서. 관광지(`/spots`) 중 테마가 `아이와` 또는 `체험` 이고 위치가 있는 곳만(DB 에 있는 곳만, 그날 해안 명소와 이름이 같은 곳은 뺌). `km` 는 그날 명소 중 가장 가까운 곳까지 곧은 거리(소수 한 자리). 관광지를 못 불러오면 빈 목록(일정은 그대로 나옴).
- 하루는 한 권역만 돕니다(차 타는 시간을 줄이려고). 첫날은 글에서 말한 권역(없으면 북쪽 — 공항이 있는 곳), 다음 날부터는 섬을 시계 방향으로(북 → 동 → 남 → 서).
- 하루 두 곳: `slot` 은 `morning`(오전) · `afternoon`(오후). 하루 안 순서는 **가까운 차례**(둘째 날부터는 전날 마지막 곳에서 가까운 곳이 먼저).
- `travel`(이동 어림): 앞 곳에서 이 곳까지. `km` 곧은 거리(DB 좌표로 하버사인), `road_km` = `km` × 도로 계수 1.4, `minutes` = 평균 시속 35km 로 나눈 값을 5분 단위로(최소 5분). `approx` 는 늘 `true` — 화면은 "약 20분 (어림)" 과 "길찾기는 지도 앱에서" 링크를 함께 씁니다. 그날 첫 곳이거나 좌표가 없으면 `null`. (계수 · 속도는 `services/kid_trip.py` 의 `ROAD_FACTOR` · `AVG_KMH` 한 곳에만)
- `lunch`(점심, 오전과 오후 사이): 허니팁 식당(마무리 Tip 목록의 서버 사본 `api/kid_food.py`) 중 그날 권역의 곳 최대 2곳, 같은 식당은 하루만. 식당 좌표가 없어서 거리 대신 `match` 로 알려요 — `town`(그날 명소와 동네 이름이 겹침) 먼저, `region`(같은 권역). 그 권역에 식당이 없으면 빈 목록.
- 나이대: `preschool` 은 두 곳 사이 이동 어림이 30분을 넘으면 1곳(하루 1~2곳), `notes` 에 `rest`(낮잠 · 쉬는 시간 넣기). `elementary` · `teen` 은 하루 2곳 그대로. 예전 값 `baby` 는 하루 1곳 + `rest`(예전 화면용으로만 남김). 화면이 `baby` 를 보내지 않게 되면서 가장 어린 값은 `preschool` 이고, 이 규칙은 이미 `preschool` 에 걸려 있어 서버 규칙은 바꾸지 않았어요.
- 바다 신호등(`sea_level`): 그날이 **오늘(한국 시간)** 일 때만 `/sea-conditions` 의 그 권역 색(`green` · `yellow` · `red` · `unknown`), 다른 날은 `null`. 값을 못 받으면 `unknown` — 안전으로 넘겨짚지 않고 `notes` 에 `sea_unknown`(공식 바다 정보 확인)을 붙여요. `red` 면 `sea_red` 알림과 함께 비 오는 날 코스를 줘요.
- `rainy_course`(비 오는 날 코스): `rainy: true` 이거나 오늘 신호등이 `red` 인 날만. 관광지(`/spots`) 중 `indoor=true` 이고 위치가 있는 곳, 그날 명소에서 곧은 거리 20km 안, 가까운 순서로 최대 2곳(DB 에 있는 곳만). `km` · `minutes` 는 그날 가장 가까운 명소에서의 어림(`approx: true`). 가까운 실내가 없으면 빈 목록 + `notes` 에 `no_indoor`. 필요 없는 날은 `null`.
- 같은 명소는 두 번 넣지 않습니다. 하루 안에서는 해변과 다른 종류를 섞습니다.
- `notes` 는 화면이 그 언어로 바꿔 보여 줄 알림 코드입니다: `easy_walk`(계단 · 가파른 길이 많은 곳을 뺌), `boat`(배를 타는 섬이 들어감 — 배 시간 확인), `cold_sea`(11~4월인데 해변이 들어감 — 물에 들어가기엔 추움), `missing`(말한 명소 중 넣지 못한 곳이 있음), `rest`(유치원생 — 쉬는 시간, 예전 값 `baby` 도), `sea_red`(오늘 바다 신호등 빨강 — 바다 대신 실내), `sea_unknown`(오늘 바다 정보 없음 — 공식 정보 확인), `no_indoor`(비 오는 날 코스에 넣을 가까운 실내가 DB 에 없음).
- `mentioned` 는 글에서 알아들은 명소 이름입니다.
- `date` 는 `start_date` 가 없으면 `null`. `start_date` 모양이 틀리면 `422`. DB 가 응답하지 않으면 `503`.

### POST /kid-trip/chat

꼬마 탐험대 '바당이에게 묻기'가 부릅니다(기획: [badang-chat.md](badang-chat.md)). 서버가 해안 명소 목록을 지시문에 넣어 Gemini 에게 묻습니다.
모델은 `GEMINI_MODEL`(기본 `gemini-3.5-flash-lite`). 키(`GEMINI_API_KEY`)가 없거나 Gemini 가 실패 · 15초를 넘기거나 고른 언어가 아닌 답을 주면 `source: "rule"` 과 **규칙으로 쓴 안내 문장**을 돌려줍니다(빈 `reply` 없음). DB 가 꺼져 있어도 명소 없이 답합니다.

요청:

```json
{ "message": "유치원생이랑 갈 해변 알려 줘", "lang": "ko", "history": [{ "role": "user", "text": "안녕" }, { "role": "model", "text": "안녕! 나는 바당이야." }] }
```

- `message` 1~300자. `lang` `ko` · `en` · `ja` · `zh`(기본 `ko`, 답 언어). `history` 앞 대화 6개까지, 한 개 600자까지, `role` 은 `user` · `model` 만. 서버는 대화를 저장하지 않습니다.

응답:

```json
{
  "reply": "협재해수욕장은 물이 얕아서 동생들이랑 놀기 좋아! …",
  "source": "ai",
  "notes": [],
  "spots": [{ "id": "C017", "name": "협재해수욕장", "region": "west", "kind": "beach" }]
}
```

- `reply` 600자까지, 늘 `lang` 언어. `source: "rule"` 이면 `notes` 순서대로 정해진 문장(운항 · 요금은 공식 링크 확인 / 안전은 현장 안내 먼저 · 119 / 마을어장은 보기만) + 질문에 나온 명소 안내, 둘 다 없으면 '자료에 없어요' 안내.
  예: `{"reply": "배 시간 · 요금 · 결항 · 문 여는 때는 자주 바뀌어서 바당이가 짐작하지 않을게. 아래 공식 링크에서 꼭 확인해 줘! 우도은(는) 꼬마 탐험대 자료에 있는 곳이야. 아래 단추로 살펴봐!", "source": "rule", "notes": ["ask_official"], "spots": [{"id": "C005", "name": "우도", "region": "east", "kind": "island"}]}`
- `ko` 가 아닌 답은 장소 이름 뒤 괄호에 DB 의 한국어 이름을 붙입니다(예: `Hamdeok Beach (함덕해수욕장)`) — 그래야 `spots` 단추가 붙습니다.
- `notes` 는 `/kid-trip/plan` 과 같은 참고자료(R1) 표시(`ask_official` · `safety_first` · `look_only`) — AI 답과 따로 늘 붙습니다.
- `spots` 는 질문 · 답에 나온 해안 명소 중 **DB 에 있는 것만**(AI 가 지어낸 장소는 단추가 되지 않음).
- 잘못된 요청(빈 글, 301자, 모르는 언어, 앞 대화 7개 · 모르는 role)은 422.

### GET /sea-life

제주 마을어장 생물 조사를 **분류 × 권역(동서남북) × 계절**로 요약한 칸들입니다. 모두 32칸(2 × 4 × 4)입니다.
원본은 공공데이터포털의 제주특별자치도 해양수산연구원 조사입니다. 해조류는 15110779, 저서동물은 15110776이고, 이용 제한이 없습니다.
요약은 `api/tools/build_sea_life.py` 가 만듭니다. 계산 방법은 `api/sea_life.py` 맨 위에 적혀 있습니다.

쿼리(모두 선택, 목록에 없는 값은 `422`):

| 이름 | 값 |
|---|---|
| `taxon` | `benthos`(저서동물: 소라·성게 같은 수산 생물) · `seaweed`(해조류) |
| `region` | `east` · `west` · `south` · `north` |
| `season` | `spring`(3~5월) · `summer`(6~8월) · `autumn`(9~11월) · `winter`(12~2월) |

응답:

```json
{
  "items": [
    {
      "taxon": "benthos", "region": "east", "season": "spring",
      "samples": 110,
      "species_count": 215,
      "density": 64.4,
      "biomass": 606.9,
      "top_species": ["보라성게", "분홍멍게", "마대오분자기", "왜곱슬거미불가사리"],
      "catch_species": ["보라성게", "마대오분자기"],
      "years": [2015, 2018, 2019, 2020, 2021],
      "fish_species": ["황돔", "옥돔", "갈치", "참돔"],
      "fish_count": 43,
      "fish_days": 83
    }
  ],
  "total": 32
}
```

- `samples`: 조사 횟수입니다. 해·차수·정점·라인·수심이 같으면 한 번으로 셉니다. 겨울은 조사가 적어서(2~27번) 숫자가 들쭉날쭉합니다. 화면에 "조사가 적어요"를 함께 보여 줍니다.
- `species_count`: 그 칸의 모든 조사에서 한 번이라도 나온 종의 수입니다(누적).
- `density`: 조사 한 번의 평균 개체수(마리/㎡)입니다. **해조류는 원본에 개체수가 없어 `null` 입니다.**
- `biomass`: 조사 한 번의 평균 생물량(g/㎡)입니다. 해조류 원본 단위는 gWWt/㎡입니다. 저서동물 원본에는 단위가 적혀 있지 않습니다.
- `top_species`: 그 권역·계절의 **대표 생물**, 최대 4개입니다. 그 칸에서 자주 나오면서 다른 곳보다 유난히 많이 나온 종을 고르고, **한 권역 안에서는 계절끼리 같은 종을 쓰지 않습니다.** 수산 생물은 먼저, '해면류'처럼 무리 이름은 나중에 고릅니다. 계산은 `api/sea_life.py` 의 `pick_signature`.
- `catch_species`: `top_species` 중 잡거나 따는 수산 생물(어종)입니다. 원본 조사에 물고기(어류)는 없어서 소라·전복·오분자기·성게·해삼·미역·감태·모자반 등이 해당합니다. 목록은 `sea_life.py` 의 `CATCH_BENTHOS` · `CATCH_SEAWEED`.
- `fish_species` · `fish_count` · `fish_days`: **그 바다에서 잡히는 물고기**입니다. 마을어장 조사에는 물고기가 없어서, 제주 수협 위판장 기록(공공데이터 15059417 '해양수산부_위판장별 어종별 위탁판매 집계', 최근 12달)으로 만듭니다. 수협 → 권역: 제주시 · 추자도 = 북, 성산포 = 동, 서귀포 = 남, 한림 · 모슬포 = 서 (양식 수협은 기른 물고기라 뺌). 수산물 표준코드 61 · 71(어류)만, '기타…' 묶음 이름은 빼고, 이름 끝의 '류'는 뗍니다. `fish_days` 는 그 계절에 위판한 날 수, `fish_count` 는 올라온 물고기 종 수, `fish_species` 는 대표 물고기 최대 4개로 `top_species` 와 같은 방법(계절끼리 안 겹침, 제주 대표 물고기 `JEJU_FISH` 는 먼저)으로 고릅니다. **저서동물(benthos) 줄에만** 있고 해조류 줄은 `[]` · `null` 입니다. 위판 원본은 `python -m tools.fetch_fish`(인증키 `FISH_API_KEY` 필요)로 받습니다.
- 정점 '용운'은 어느 마을인지 확인하지 못해 요약에서 뺐습니다. 일자와 차수가 모두 없는 해조류 2020년 자료도 계절을 알 수 없어 뺐습니다.

### GET /closed-seasons

바닷속 친구 달력의 **"언제 잡으면 안 될까?" 퀴즈**가 쓰는 금어기(포획·채취 금지 기간)입니다. 누구나 볼 수 있습니다.
출처는 **수산자원관리법 시행령 [별표 1]** (2026. 6. 23. 개정, 국가법령정보센터)이고, 법령 글을 그대로 옮깁니다(`api/closed_seasons.py`).
제주 바다에 나오는 친구만 골랐고, 어업 종류 · 위도 · 장관 고시처럼 조건이 복잡한 것(갈치 · 참조기 · 꽃게 등)은 뺐습니다.

쿼리(선택, 목록에 없는 값은 `422`):

| 이름 | 값 |
|---|---|
| `group` | `benthos`(수산 생물) · `fish`(물고기) · `seaweed`(해조류) |

응답:

```json
{
  "items": [
    {
      "id": "sora", "name": "소라", "local_name": "구쟁기", "group": "benthos",
      "start": "06-01", "end": "08-31", "scope": "jeju",
      "exception_where": "추자도", "exception_start": "07-01", "exception_end": "08-31",
      "may_change": false
    }
  ],
  "total": 11,
  "law": "수산자원관리법 시행령 [별표 1] (2026. 6. 23. 개정)",
  "source_url": "https://www.law.go.kr/법령/수산자원관리법시행령"
}
```

- `start` · `end`: `"MM-DD"`. `end` 가 `start` 보다 앞이면 다음 해까지입니다(우뭇가사리 11-01 ~ 03-31).
- `scope`: `jeju` 는 제주 기준(전복은 다른 지역 9.1~10.31, 오분자기 · 넓미역은 제주에만), `all` 은 전국 같음.
- `exception_*`: 같은 제주 안에서도 기간이 다른 곳(소라: 추자도 7.1~8.31). 없으면 셋 다 `null`.
- `may_change`: 시·도지사가 따로 고시하면 기간이 달라질 수 있음(참문어 · 넓미역). 화면에 "고시로 달라질 수 있어요"를 함께 보여 줍니다.
- 법령이 바뀌면 `closed_seasons.py` 의 표와 `LAW_NAME` 을 함께 고칩니다.

### GET /sea-conditions

오늘의 바다 신호등. 권역 4곳의 지금 파고 · 풍속과 앞으로 6시간 강수확률을 Open-Meteo(무료 · 키 없음)에서 가져와 신호등 색으로 바꿉니다. 결과는 서버에 30분 동안 저장해 두고 다시 씁니다.

쿼리: `region` (선택, `east` · `west` · `south` · `north`) — 주면 그 권역 하나만 돌려줍니다.

```json
{
  "items": [
    { "region": "east", "level": "yellow", "wave_m": 0.9, "wind_ms": 6.1, "rain_prob": 30, "reasons": ["wave"] }
  ],
  "fetched_at": "2026-12-07T09:30:00+09:00",
  "source": "Open-Meteo",
  "source_url": "https://open-meteo.com/",
  "official_links": [
    { "key": "sea_weather", "url": "https://www.weather.go.kr/w/ocean/forecast/sea-forecast.do" },
    { "key": "tide", "url": "https://www.khoa.go.kr/oceangrid/khoa/intro.do" }
  ]
}
```

- `level`:
  - `red`: 파고 1.5m 이상 또는 풍속 14m/s 이상.
  - `yellow`: 파고 0.8m 이상, 풍속 9m/s 이상, 강수확률 60% 이상 가운데 하나라도 해당.
  - `green`: 그 밖. 화면에는 '안전'이 아니라 '주의해서 가능'으로 씁니다.
  - `unknown`: 불러오지 못함. 화면에는 '정보 없음 — 출발 전 공식 안내 확인'으로 씁니다. 임의로 안전하다고 하지 않습니다.
- `reasons`: 색을 정한 까닭. `wave` · `wind` · `rain` 가운데 몇 개, `green` · `unknown` 은 빈 목록.
- `wave_m` · `wind_ms` · `rain_prob`: 받지 못한 값은 `null`. 하나라도 `null` 이고 다른 값으로 `red`/`yellow` 가 아니면 `unknown` 입니다.
- `fetched_at`: 외부에서 받아 온 시각(한국 시간). 모두 실패하면 `null`.
- 기준값은 `services/sea_conditions.py` 의 `LIMITS` 한 곳에만 둡니다. 참고용이며 기상특보 · 현장 출입 통제가 우선입니다.
- 물때는 무료 · 키 없는 실시간 자료가 없어 계산하지 않고, `official_links` 의 `tide`(바다누리)로 안내합니다.

### GET /missions

명소 카드 위에 나오는 **나이대별 탐험 미션**입니다. 누구나 볼 수 있습니다.
미션 글은 새 사실을 지어내지 않고 이미 있는 자료에서만 만듭니다: 해안 명소의 `overview` · `kid_tip` · `caution`, 낱말 카드(불턱 · 테왁 · 구쟁기 · 물질), 금어기 표(`/closed-seasons`).
원본은 `supabase/missions.json`, DB 는 `missions` 표(`011_missions.sql`), seed 는 `python -m tools.build_missions_seed` 로 만듭니다.

쿼리(둘 다 선택, `age` 가 목록에 없으면 `422`):

| 이름 | 값 |
|---|---|
| `spot_id` | 해안 명소 id (`C001` …). 없는 id 면 빈 목록 |
| `age` | `preschool`(유아 4~6세) · `lower`(초등 저학년 7~9세) · `upper`(초등 고학년 10~12세) |

응답 (명소 → 나이대 → 순서대로):

```json
{
  "items": [
    {
      "id": "C001-lower-1", "spot_id": "C001", "age": "lower", "type": "quiz",
      "prompt": "이호테우 등대는 어떤 동물 모양일까요?", "hint": "빨간색과 흰색 등대를 봐요.", "answer": "말",
      "near_water": false
    }
  ],
  "total": 2
}
```

- `type`: `observe`(관찰) · `find`(찾기) · `quiz`(퀴즈) · `photo`(사진).
- `hint` · `answer`: 없으면 `null`. 관찰 · 사진 미션은 정답이 없습니다.
- `near_water`: 물가(모래밭 · 물가 바위 · 바다 바로 옆 길 · 용천수)에 가야 하는 미션. 화면은 그 권역의 `/sea-conditions` 가 `red` 나 `unknown` 이면 이 미션을 숨기고 까닭을 알려 줍니다. 명소 · 나이대마다 멀리서 하는 미션(`false`)이 하나 이상 있습니다.
- 나이대 ↔ 플래너 `companions`: `preschool` → `preschool`, `lower` · `upper` → `elementary`. 화면이 고른 나이대를 플래너에 그대로 이어 줍니다.

### GET /weather (계획 — 아직 없음, 바다 날씨는 `/sea-conditions`)

```json
{
  "rainy_today": true,
  "message": "오늘 제주는 비 소식이 있어요. 실내 코스를 추천해요.",
  "areas": [
    {
      "area": "제주시",
      "days": [
        { "date": "2026-12-01", "label": "비", "icon": "rain", "temp_min": 8.1, "temp_max": 12.4, "rain_prob": 80 }
      ]
    },
    { "area": "서귀포시", "days": [ ... ] }
  ]
}
```

- `icon`: `sun` · `cloud` · `rain` · `snow` · `fog`
- `days` 는 오늘부터 4일. 날씨 서비스가 응답하지 않으면 `503`.

### POST /agent/plan (계획 — 아직 없음, 꼬마 탐험대 일정은 `/kid-trip/plan`)

요청:

```json
{ "message": "부모님과 2박 3일, 많이 걷지 않는 코스", "days": 2, "companions": "부모님", "start_date": "2026-12-01" }
```

- `message` 필수(1~500자). `days` 1~3(기본 2). `companions`, `start_date` 는 선택.

응답:

```json
{
  "mode": "ai",
  "answer": "짧은 설명 글",
  "itinerary": [ ... Itinerary ... ],
  "sources": [ Spot, ... ]
}
```

- `mode`: `ai`(AI 가 짠 일정) 또는 `rule`(AI 를 쓸 수 없을 때 규칙으로 짠 일정). 화면은 `rule` 일 때 "간단 추천" 표시를 붙입니다.
- `sources` 는 일정에 나온 관광지입니다. 일정의 `spot_id` 는 항상 `sources` 안에 있습니다.
- 하루 안의 항목은 오전 → 점심 → 오후 → 저녁 순으로 옵니다.
- 글에서 말한 관광지는 먼저 넣습니다(규칙 방식은 하루 3곳까지). 다 넣지 못하면 `answer` 에 넣지 못한 곳을 적어 줍니다.

### GET /me

```json
{ "id": "사용자 UUID", "email": "user@example.com", "is_admin": false, "suspended": false }
```

- `is_admin` 은 서버 환경변수 `ADMIN_EMAILS` 에 적힌 이메일인지로 서버가 판단합니다.
- `suspended` 가 `true` 면 이용이 정지된 계정입니다.

### 관리자 주소 (`/admin/*`)

모든 `/admin/*` 주소는 로그인이 필요하고(`401`), `ADMIN_EMAILS` 에 없는 계정이 부르면 **`403`** 을 돌려줍니다. (메뉴를 숨기는 것만으로 막지 않고 서버가 직접 막습니다.)

#### GET /admin/users

쿼리(모두 선택): `q`(이메일 일부, 최대 50자) · `cursor`(앞 응답의 `next_cursor`) · `size`(1~50, 기본 20)

응답(최근 가입한 순):

```json
{
  "items": [
    {
      "id": "사용자 UUID",
      "email": "user@example.com",
      "suspended": false,
      "created_at": "2026-12-01T03:00:00+00:00",
      "favorite_count": 2,
      "trip_count": 1
    }
  ],
  "next_cursor": 10
}
```

#### PATCH /admin/users/{id}

요청: `{ "suspended": true }` (또는 `false`)

- 응답: 고쳐진 `AdminUser` 한 줄.
- 관리자가 자기 자신을 정지하려고 하면 **`400`**(`"자기 자신은 정지할 수 없습니다."`).
- 없는 사용자면 **`404`**.

#### GET /admin/spots

쿼리(모두 선택): `q`(이름 · 한 줄 소개) · `hidden`(`true` 숨긴 곳만 / `false` 보이는 곳만 / 생략 전체) · `cursor` · `size`(1~50, 기본 20)

응답(`Spot` 에 `hidden`, `source` 포함):

```json
{ "items": [ { "id": 1, "title": "성산일출봉", "...", "hidden": false, "source": "sample" } ], "next_cursor": 20, "total": 12 }
```

#### POST /admin/spots

요청(`title`, `category`, `area` 필수):

```json
{
  "title": "새 여행지",
  "category": "관광지",
  "area": "동부",
  "address": "제주특별자치도 제주시 ...",
  "one_liner": "한 줄 소개",
  "overview": "긴 소개",
  "theme_tags": ["바다"],
  "indoor": false,
  "lat": 33.45,
  "lng": 126.94
}
```

- 응답: **`201`** 추가된 `AdminSpot` (`source` 는 `"admin"`).
- 검사 실패 시 **`422`**: 빈 제목(공백만 포함), 목록에 없는 분류·지역·테마, 제주 밖 좌표(`lat` 32.5~34.5, `lng` 125.5~127.5), 잘못된 사진 주소.

#### PATCH /admin/spots/{id}

보낸 칸만 고칩니다(`title`, `category`, `area`, `address`, `one_liner`, `overview`, `theme_tags`, `indoor`, `hidden`, `lat`, `lng`, `image_url`, `image_credit`, `image_source_url`).

- 숨김은 `{ "hidden": true }`, 다시 보이기는 `{ "hidden": false }`.
- 고칠 내용이 비어 있으면 **`400`**, `null` 로 고치려 하거나 값이 규칙에 어긋나면(빈 제목, 제주 밖 좌표 등) **`422`**, 없는 번호면 **`404`**.

#### GET /admin/coast-spots

꼬마 탐험대 해안 명소 목록(숨긴 곳 포함). 커서 기반 페이지네이션을 씁니다.

쿼리(모두 선택): `q`(이름 · 동네 · 소개) · `region` · `kind` · `hidden`(`true`/`false`) · `cursor`(예: `C005`) · `size`(1~50, 기본 20)

응답(`CoastSpot` 에 `hidden` 포함):

```json
{ "items": [ { "id": "C001", "name": "이호테우해수욕장", "...", "hidden": false } ], "next_cursor": "C020", "total": 22 }
```

#### POST /admin/coast-spots

요청(`name`, `kind`, `region` 필수):

```json
{
  "name": "김녕해수욕장",
  "kind": "beach",
  "region": "east",
  "area": "제주시 구좌읍",
  "lat": 33.557,
  "lng": 126.759,
  "overview": "에메랄드빛 얕은 바다",
  "kid_tip": "모래가 고와서 맨발로 걷기 좋아요.",
  "caution": "바람이 강한 날에는 파도를 조심해요.",
  "official_url": "https://www.visitjeju.net/"
}
```

- 응답: **`201`** 추가된 `AdminCoastSpot` (`id` 는 `C023` 처럼 자동 발급).
- 빈 이름, 목록 밖 권역·종류, 제주 밖 좌표(`lat` 32.5~34.5, `lng` 125.5~127.5), `https://` 가 아닌 `official_url` 은 **`422`**.

#### PATCH /admin/coast-spots/{id}

보낸 칸만 고칩니다(`name`, `kind`, `region`, `area`, `lat`, `lng`, `overview`, `kid_tip`, `caution`, `official_url`, `hidden`).

- `caution` · `official_url` 은 빈 글자(`""`)로 보내면 `null`(지움)로 저장됩니다.
- 숨김은 `{ "hidden": true }`, 다시 보이기는 `{ "hidden": false }`.
- 고칠 내용이 없으면 **`400`**, 잘못된 값이면 **`422`**, 없는 번호면 **`404`**.

#### POST /admin/ai/plan

관리자가 자연어로 물품(해안 명소 · 일반 관광지) **추가 · 문구 정리(수정) · 숨김 / 다시 보이기**를 시키면, Gemini AI 가 바로 DB 를 고치지 않고 **검증된 변경 초안 목록**을 돌려줍니다. 화면은 초안을 보여 주고, 관리자가 **[적용]**을 눌렀을 때 기존 `POST/PATCH /admin/*` 주소로 실제 반영합니다.

- 선택 헤더 `X-Gemini-Key`: 서버의 `GEMINI_API_KEY` 가 비어 있을 때 관리자가 입력한 Gemini 키(영문·숫자·`_`·`-`·`.` 20~200자, 잘못되면 `422`). 서버는 이 요청에만 쓰고 저장·로그하지 않습니다.

요청:

```json
{ "instruction": "김녕해수욕장 동쪽 해변으로 새로 추가해 줘. 바람 센 날 주의 문구도 넣어 줘.", "target": "coast" }
```

- `instruction`: 필수(1~500자). `target`: `"coast"`(해안 명소) · `"spot"`(일반 관광지) · `"auto"`(자동 판별, 기본 `"auto"`).

응답:

```json
{
  "source": "ai",
  "summary": "김녕해수욕장을 동쪽 해변으로 추가하는 초안 1건을 만들었어요.",
  "actions": [
    {
      "target": "coast",
      "op": "create",
      "spot_id": null,
      "label": "김녕해수욕장 (새 해안 명소)",
      "reason": "동쪽 해변으로 추가하고 아이 팁과 주의 문구를 정리했습니다.",
      "payload": {
        "name": "김녕해수욕장",
        "region": "east",
        "kind": "beach",
        "area": "제주시 구좌읍",
        "kid_tip": "모래가 고와서 아이와 걷기 좋아요.",
        "caution": "바람이 강한 날에는 파도를 조심해요."
      }
    }
  ]
}
```

- `source`: `"ai"`(Gemini 가 만든 초안) 또는 `"rule"`(키가 없거나 AI 실패 시 규칙으로 만든 초안/안내).
- `op`: `"create"` · `"update"` · `"hide"` · `"unhide"` (영구 삭제는 만들지 않음).
- `update` · `hide` · `unhide` 는 **실제 DB 에 존재하는 `spot_id` 만** 남기고 AI 가 지어낸 번호는 서버가 버립니다.
- 모든 `payload` 는 `CoastSpotCreate`/`CoastSpotPatch`/`SpotCreate`/`SpotPatch` 규칙(선택지 · 제주 범위 좌표 · `https://` 링크)을 통과한 값만 돌려줍니다.

### 찜 (계획 — 아직 없음)

- `GET /me/favorites` → `[ Spot, ... ]` (최근에 찜한 순)
- `POST /me/favorites` 요청 `{ "spot_id": 12 }` → `201` `{ "spot_id": 12 }` (이미 찜했어도 201, 없는 관광지면 404)
- `DELETE /me/favorites/12` → `204` (본문 없음)

### 저장한 일정 (계획 — 아직 없음)

- `GET /me/trips` → `[ { "id": 3, "title": "부모님과 제주", "itinerary": [ ... ], "created_at": "2026-12-01T03:00:00+00:00" } ]`
- `POST /me/trips` 요청 `{ "title": "부모님과 제주", "itinerary": [ ... ] }` → `201` 저장된 일정
- `DELETE /me/trips/3` → `204` (내 일정이 아니면 404)
