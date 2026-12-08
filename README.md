# 제주한바퀴: 꼬마탐험대

어린이와 외국인 관광객이 제주의 해안 명소 26곳과 해녀 문화를 안전하고 생생하게 탐험하는 AI 문화·관광 가이드 웹앱.
웹과 앱이 **같은 서버, 같은 DB** 를 쓰고, 화면은 4개 언어(한국어 · English · 日本語 · 中文)로 볼 수 있습니다.

```
[web  Next.js] ─┐                     ┌─ Supabase (PostgreSQL · 구글 로그인)
                ├─→ [api  FastAPI] ───┼─ Gemini (바당이 챗봇 · 관리자 AI 비서)
[app  Flutter] ─┘                     └─ Open-Meteo (오늘의 바다 신호등)

[api/tools/]  해양수산연구원 마을어장 조사 · 수협 위판 공공데이터 → 우리 기준으로 고치기 → seed SQL
```

| 폴더 | 내용 |
|---|---|
| `web/` | 웹 화면 (Next.js, Tailwind) |
| `app/` | 앱 화면 (Flutter — 안드로이드 · 웹) |
| `api/` | 서버 (FastAPI) · 데이터 만드는 도구 · 테스트 |
| `supabase/` | DB 테이블 정의(마이그레이션 11개) · 넣을 데이터(seed 4개) |
| `docs/` | 문서 (아래 "문서" 표) |
| `portfolio/` | 제출물 — 소개 영상 · 포트폴리오 PDF · PPTX · QR · 화면 캡처 |
| `dev/` | Docker 로 띄우는 로컬 DB와 켜기 · 끄기 스크립트 |

## 제출물 — 영상 · 포트폴리오 · 배포 주소

파일은 [portfolio/](portfolio/README.md) 폴더에 있습니다. (2026-12-08 로컬 실측 기준)

| 번호 | 무엇 | 어디 |
|---|---|---|
| 1 | 기능 구현 · 소개 영상 — 발표 대체 (2분 59초, 음성 해설 · 돌담체 자막) | [portfolio/kkoma_intro.mp4](portfolio/kkoma_intro.mp4) |
| 2 | 포트폴리오 (PDF 43쪽) | [portfolio/kkoma_portfolio.pdf](portfolio/kkoma_portfolio.pdf) |
| 3 | Vercel 배포 주소와 QR 코드 | 웹 <https://kkoma-tamheomdae.vercel.app> · 앱 <https://kkoma-tamheomdae-app.vercel.app> · 서버 <https://jeju-hanbakwi-api-rho.vercel.app/docs> |
| 4 | 포트폴리오 pptx (43장, 학교안심 돌담체) | [portfolio/꼬마탐험대 이지원 포트폴리오(최종2).pptx](portfolio/%EA%BC%AC%EB%A7%88%ED%83%90%ED%97%98%EB%8C%80%20%EC%9D%B4%EC%A7%80%EC%9B%90%20%ED%8F%AC%ED%8A%B8%ED%8F%B4%EB%A6%AC%EC%98%A4%28%EC%B5%9C%EC%A2%852%29.pptx) |

휴대폰 카메라로 QR 코드를 비추면 바로 열립니다.

| 웹 서비스 (Next.js) | 앱 웹 빌드 (Flutter) | 서버 API 문서 (FastAPI) |
| :---: | :---: | :---: |
| <img src="portfolio/qr_web.png" alt="웹으로 가는 QR 코드" width="160"> | <img src="portfolio/qr_app.png" alt="앱으로 가는 QR 코드" width="160"> | <img src="portfolio/qr_api.png" alt="서버 API 문서로 가는 QR 코드" width="160"> |

## 주요 화면

| 시작 화면 · 4개 언어 | 해안 명소 26곳 · 탐험 미션 156개 | 해녀 삼춘 15초 영상 |
| :---: | :---: | :---: |
| ![시작 화면](portfolio/screen_main.png) | ![해안 지도](portfolio/screen_spots.png) | ![해녀 이야기](portfolio/screen_haenyeo.png) |

| 기능 | 하는 일 |
|---|---|
| 해안 지도 | 동서남북 해안 · 포구 26곳을 종류별로 고르고 '자동으로 한 바퀴', 오늘의 바다 신호등, 나이대별 탐험 미션 |
| 탐험 수첩 | 미션 스탬프 · 권역 배지 · 관찰 사진 (사진은 기기에만 저장, 서버로 보내지 않음) |
| 바다 낱말 · 해녀 영상 | 불턱 · 테왁 · 구쟁기 · 물질 카드와 해녀 삼춘 이야기 영상(목소리 · 자막 2초 뒤 시작) |
| 바닷속 친구 달력 · 금어기 퀴즈 | 마을어장 조사 · 수협 위판 공공데이터로 계절별 바다 친구, 수산자원관리법 금어기 |
| 쓰레기 줍기 게임 · 약속 | 쓰레기만 줍고 바다 친구는 지키기, 바다에서 피할 것과 공식 안내 링크 |
| 바당이 플래너 · 허니팁 | DB 에 있는 명소로만 일정(이동 어림 · 점심 · 비 오는 날 코스), 아이와 먹기 좋은 바다 음식 |
| 관리자 모드 | `/admin` 에서 명소 추가 · 수정 · 숨김, AI 비서에게 말로 시키기 |

## 문서

| 문서 | 내용 |
|---|---|
| [구조와 설계](docs/architecture.md) | 층 나누기, 자료가 흐르는 길, 테스트 전략 |
| [API 명세](docs/api.md) | 서버 주소와 응답 모양 (웹·앱이 함께 쓰는 약속) |
| [화면·디자인 기준](docs/design.md) | 디자인 토큰, 화면 구성 |
| [고도화 기획](docs/upgrade-plan.md) | 바다 신호등 · 포구 4곳 · 탐험 미션 · 수첩 · 관리자 모드를 더한 분석 · 우선순위 · 설계 |
| [바당이 챗봇](docs/badang-chat.md) | Gemini 챗봇 기획, 지시문, 공식 링크로만 안내하는 규칙 |
| [해녀 삼춘 영상](docs/haenyeo-video.md) | AI 생성 영상 만들기, 출처 표시 |
| [해안 명소 AI 그림](docs/coast-ai-images.md) | 명소 26곳 실사풍 그림 만들기 |
| [음성 대본](docs/voice-script.md) | 화면에서 나오는 소리 전체 |
| [발표 대체 영상 대본](docs/demo-script.md) | 영상(2분 59초) 장면 · 해설 시간표 — 인사 · 주제 · 목차 · 목적 · 도입 배경 → 실제 화면 |
| [배포 안내](docs/deploy.md) | Supabase + Vercel 무료 등급에 올리는 순서 |
| [운영과 수정](docs/operations.md) | 올린 뒤 살펴보기, 데이터 바꾸기, 사고 대응 |
| [관리자 사용법](docs/admin-guide.md) | 사용자 · 여행지 정보를 직접 관리하는 방법 |
| [개인정보 처리방침](docs/privacy-policy.md) | 처리방침 · 수집·이용 동의서 (학습용 초안) |
| [앱 스토어 배포](docs/store-publishing.md) · [등록 문구 초고](docs/store-listing-draft.md) | 구글 플레이 · 앱 스토어 준비 |
| [일차별 브랜치](docs/steps.md) | `step-N` 쓰는 방법 |
| [체크리스트](docs/CHECKLIST.md) | 무엇을 확인했고 무엇이 남았는지 |
| [사진 출처](docs/photo-credits.md) | 샘플 사진의 저작자와 라이선스 |

## 지키는 규칙

1. 화면(web, app)은 DB·AI·외부 API 를 직접 부르지 않고 **반드시 서버(api)를 거칩니다.**
2. **로그인만 예외**입니다. 화면이 Supabase 로 구글 로그인을 하고, 받은 토큰을 서버에 보내 확인받습니다.
3. **비밀 키는 `api/.env` 에만** 둡니다. `.env` 파일은 git 에 올라가지 않습니다.
4. 일정과 챗봇 답에는 **DB 에 있는 명소만** 넣습니다. 배 시간 · 날씨 · 운영 시간은 지어내지 않고 공식 링크로 안내합니다.
5. 관찰 사진은 **기기에만** 저장하고 서버로 보내지 않습니다. 플래너는 개인정보 수집·이용 동의 뒤에만 글을 서버로 보냅니다.

## 처음 실행하기

준비물: Node.js 22 이상 · Python 3.12 이상 · Flutter 3.35 이상 · Docker Desktop(로컬 DB) 또는 Supabase 프로젝트
폴더는 `C:\work\jeju\jeju-hanbakwi` 처럼 **영문 경로**에 두세요.

**한 번에 켜기:** 루트의 `start.cmd` 를 두 번 누르면 로컬 DB(Docker) + 서버(8000) + 웹(3000)이 켜집니다. 끄기는 `stop.cmd`.

### 1. DB 만들기

Supabase 대시보드 > SQL Editor 에 [`supabase/migrations/`](supabase/migrations) 의 SQL 파일을 **번호 순서대로**(001 → 011) 실행한 뒤, `supabase/seed_*.sql` 로 해안 명소 · 미션 · 바다 생물 데이터를 넣습니다.

### 2. 서버 (api)

```bash
cd api
python -m venv .venv
.venv\Scripts\activate            # macOS·Linux: source .venv/bin/activate
pip install -r requirements-dev.txt
copy .env.example .env            # 그다음 .env 를 열어 값을 채웁니다
uvicorn main:app --reload
```

`http://localhost:8000/docs` 에서 주소를 직접 눌러 볼 수 있습니다. 테스트는 `pytest`.

### 3. 웹 (web)

```bash
cd web
npm install
copy .env.local.example .env.local
npm run dev
```

`http://localhost:3000` · 검사는 `npm run lint` · `npx tsc --noEmit` · `npm test` · `npm run build`

### 4. 앱 (app)

**서버(2번)를 먼저 켜 둡니다.** 서버가 꺼져 있으면 앱은 안내와 다시 시도 단추만 보여 줍니다.

```bash
cd app
flutter pub get
copy env.example.json env.json
flutter run -d chrome --dart-define-from-file=env.json     # 크롬으로
flutter run --dart-define-from-file=env.json               # 에뮬레이터로 (먼저 켜 두기)
```

웹 글 · 그림 · 자막을 바꾸면 `node app/tool/export_web_content.mjs` 로 앱에도 옮깁니다. 검사는 `flutter analyze` · `flutter test`.

## 실측 점검 — 2026-12-08 로컬

| 무엇 | 결과 |
|---|---|
| 자동 테스트 | **601건 모두 통과** — 서버 `pytest` 149 · 웹 `vitest` 276 · 앱 `flutter test` 176 |
| 로컬 서버 | `/health` ok · 주소 22개 · 해안 명소 26 · 미션 156 · 바다 생물 32 · 금어기 11 · 플래너 2.1초 |
| 로컬 웹 | 4개 언어 × 375 · 768 · 1024 · 1280px 에서 글씨 넘침 0 |

확인하지 못한 것(진짜 Gemini 답 · 실제 폰 · 소리)은 [체크리스트](docs/CHECKLIST.md)에 ⏳ 로 남겨 두었습니다.

## 데이터 만들기

```bash
cd api
python -m tools.build_coast_seed      # supabase/coast_spots.json → seed_coast_spots.sql
python -m tools.build_missions_seed   # supabase/missions.json → seed_missions.sql (미션 156개)
python -m tools.fetch_fish            # 수협 위판 오픈API → api/data/raw/fish.csv (FISH_API_KEY 필요)
python -m tools.build_sea_life        # 마을어장 조사 CSV (+ fish.csv) → seed_sea_life.sql
```

## 내가 직접 한 일 vs AI 활용 영역

- **내가 직접 기획·검증한 일**
  - 어린이·외국인 눈높이 탐험 콘셉트 설계, 제주 전역 해안 거점 26곳(`C001`~`C026`)·미션 156개 데이터 구조화
  - 실제 제주어 어휘·어미(`-허주`, `-봅서예`, `-맙서예`) 고증, 내레이션·자막 싱크 교정
  - AI 윤리 기준: 실존 인물 초상권 배제(가상 캐릭터), AI 생성 콘텐츠 명시, 해녀 작업장 촬영·채취 금지 에티켓 반영
- **AI 를 활용해 구현한 일**
  - 16:9 해안 명소·항구 카드 이미지(김녕항·위미항·도두항·사계항 등)와 15초 해녀 다큐 클립(불턱·테왁·구쟁기·물질) 생성
  - 바당이 챗봇 대화 로직, 프론트엔드 · DB 마이그레이션 코드 작성

## 트러블슈팅 — 막혔던 것과 해결한 방법

1. **Supabase 배포 DB 스키마 불일치** — `missions` 테이블과 `coast_spots` 의 새 칸(`caution`, `kid_tip` 등)이 없어 42703 오류. 마이그레이션 `007`~`011` 을 순서대로 실행해 맞추고 명소 26곳 · 미션 156개를 다시 넣음.
2. **해녀 영상 내레이션 · 자막 싱크와 제주어 표기** — 목소리가 영상과 동시에 시작해 몰입이 떨어지고 어미가 어색함. 목소리를 2초 늦추고 `.vtt` 자막 시간을 2 · 7 · 12초로 옮기고, 표현을 제주어로 전부 고침(`되지 맙서` → `대지 맙서예`).
3. **발표 직전 Vercel 무료 배포 하루 한도(100회)** — 잦은 배포로 최신본이 막힘. 보조 Vercel 계정으로 같은 주소(`kkoma-tamheomdae.vercel.app`)에 웹을 다시 배포하고 시연 영상을 녹화해 발표를 지킴.

## 쓰는 외부 서비스 (모두 무료 등급)

Supabase · Vercel · Google Gemini · Open-Meteo · 공공데이터포털(제주 해양수산연구원 마을어장 조사 · 수협 위판 오픈API) · 한국관광공사 TourAPI(명소 주소) · Google 지도(위치 · 식당 링크)
