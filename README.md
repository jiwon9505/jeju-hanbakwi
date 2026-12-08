# 꼬마 탐험대 — 제주 바당 비밀 낱말

> 제주어 낱말을 풀며 떠나는 바다 탐험

아이와 부모가 제주 해안의 포구 · 항 · 해변을 돌며 **해녀의 제주어 바다 낱말**(불턱 · 테왁 · 구쟁기 · 물질)을 만나고, 바다에서 지킬 약속을 배우고, 아이와 갈 일정까지 짜 보는 웹 · 앱입니다.
웹과 앱이 **같은 서버, 같은 DB** 를 쓰는 수업 구조([강사 샘플 「제주 한 바퀴」](https://github.com/lsy3709/jeju-hanbakwi))를 따라, 주제를 "아이와 함께하는 제주 바다 탐험"으로 바꿔 만들었어요. 한국어 · English · 日本語 · 中文 네 언어로 볼 수 있습니다.

```
[web  Next.js] ─┐                     ┌─ Supabase (PostgreSQL)
                ├─→ [api  FastAPI] ───┼─ Gemini (바당이 챗봇)
[app  Flutter] ─┘                     ├─ Open-Meteo (오늘의 바다 신호등 — 파도 · 바람 · 비)
                                      └─ 해안 명소 26곳 · 바다 친구 요약(마을어장 조사 · 수협 위판)

[api/tools/fetch_fish.py · build_sea_life.py]  공공데이터 → 권역 × 계절 요약 → DB 에 넣을 SQL
```

화면(web · app)은 **서버(api)의 주소만 부르고**, DB · AI · 외부 자료는 서버만 만집니다. 자세한 설명은 [docs/architecture.md](docs/architecture.md).

| 폴더 | 내용 |
|---|---|
| `web/` | 웹 화면 (Next.js 16, Tailwind) |
| `app/` | 휴대폰 앱 (Flutter — 안드로이드 · 웹) — [app/README.md](app/README.md) |
| `api/` | 서버 (FastAPI) — 주소(`routers/`) → 일(`services/`) → DB(`repo.py`) · 데이터 도구(`tools/`) · 테스트 |
| `supabase/` | DB 만들기(`migrations/`)와 데이터(`seed_*.sql`, `*.json`) |
| `docs/` | 문서(아래 "문서" 표) · 포트폴리오 · 소개 영상 · QR |
| `dev/` | 내 PC에서 연습하는 Docker 로컬 DB |

## 목차

1. [제출물 — 영상 · 포트폴리오 · 배포 주소](#제출물--영상--포트폴리오--배포-주소) — 무엇을 만들었는지 한눈에
2. [무엇을 할 수 있나](#무엇을-할-수-있나) — 기능 9가지
3. [문서](#문서) · [브랜치](#브랜치) · [지키는 규칙](#지키는-규칙)
4. [다시 열었을 때 — 10분 튜토리얼](#다시-열었을-때--10분-튜토리얼) — 오랜만에 열어 다시 켜기
5. [처음 실행하기](#처음-실행하기) · [VS Code 에서 작업하기](#vs-code-에서-작업하기) — 새 PC에서 처음부터
6. [검사](#검사) · [실측 점검](#실측-점검--서버와-db-가-정말-연결됐는지) · [데이터 가져오기](#데이터-가져오기) · [배포](#배포) — 고친 뒤 확인하고 올리기
7. [내 주제로 바꾸기](#내-주제로-바꾸기) · [쓰는 외부 서비스와 자료](#쓰는-외부-서비스와-자료)

## 제출물 — 영상 · 포트폴리오 · 배포 주소

최종 프로젝트에서 내는 묶음입니다. 파일은 [docs/](docs) 폴더에 있습니다.

| 번호 | 무엇 | 어디 |
|---|---|---|
| 0 | **한곳에서 보기 (최종 제출 폴더)** | [portfolio/](portfolio) ([portfolio/README.md](portfolio/README.md)) |
| 1 | 기능 소개 영상 (2분 55초, **한국어 음성 해설 · 돌담체 자막**, 12-07 고도화 포함) | [portfolio/kkoma_intro.mp4](portfolio/kkoma_intro.mp4) · [docs/media/kkoma-demo.mp4](docs/media/kkoma-demo.mp4) · 대본 [docs/demo-script.md](docs/demo-script.md) |
| 2 | 포트폴리오 PDF (A4 31쪽, 12-07 최종본) | [portfolio/kkoma_portfolio.pdf](portfolio/kkoma_portfolio.pdf) · [docs/kkoma-tamheomdae.pdf](docs/kkoma-tamheomdae.pdf) |
| 3 | Vercel 배포 주소와 QR 코드 | 웹 <https://kkoma-tamheomdae.vercel.app> · 앱 <https://kkoma-tamheomdae-app.vercel.app> · 서버 <https://jeju-hanbakwi-api-rho.vercel.app/docs> · [portfolio/qr_web.png](portfolio/qr_web.png) · [docs/qr](docs/qr) |
| 4 | 포트폴리오 PPTX (42장, 16:9, 12-07 최종본) | [portfolio/kkoma_portfolio.pptx](portfolio/kkoma_portfolio.pptx) · [docs/kkoma-tamheomdae.pptx](docs/kkoma-tamheomdae.pptx) |

휴대폰 카메라로 QR 을 비추면 바로 열립니다.

| 웹 | 앱 (Flutter 웹 빌드) | 서버 API 문서 |
|:---:|:---:|:---:|
| <img src="docs/qr/web.svg" width="150" alt="웹 주소 QR"> | <img src="docs/qr/app.svg" width="150" alt="앱 주소 QR"> | <img src="docs/qr/api.svg" width="150" alt="서버 API 문서 QR"> |
| [kkoma-tamheomdae.vercel.app](https://kkoma-tamheomdae.vercel.app) | [kkoma-tamheomdae-app.vercel.app](https://kkoma-tamheomdae-app.vercel.app) | [jeju-hanbakwi-api-rho.vercel.app/docs](https://jeju-hanbakwi-api-rho.vercel.app/docs) |

QR 그림은 [docs/qr/](docs/qr)에 SVG 로 있어 크게 인쇄해도 깨지지 않습니다. 주소가 바뀌면 QR 도 다시 만들어야 합니다.

## 무엇을 할 수 있나

| 기능 | 내용 |
|---|---|
| 해안 지도 · 명소 | 제주 해안 명소 26곳을 동 · 서 · 남 · 북 권역으로 나눠 보여 주고, 아이와 갈 때 지킬 것 한 줄 · 주의 · 공식 링크를 붙여요 |
| 명소 정보 카드 | 추천 시간 · 탐험 포인트 · 출처 · 자료 갱신일 · 사진 종류. 주소 · 운영시간 · 요금은 확인 전이면 `검증 필요` 와 공식 링크로만 |
| 나이대 · 탐험 미션 | 처음 한 번 나이대(유아 4~6 · 초등 저학년 7~9 · 초등 고학년 10~12)를 고르면 명소마다 관찰 · 찾기 · 퀴즈 · 사진 미션. 바다 신호등이 빨강 · 정보 없음이면 물가 미션은 숨겨요. 고른 나이대는 플래너와 같이 써요 |
| 탐험 수첩 | 미션을 마치면 스탬프 → 명소 · 권역 배지 · 바다 친구 도감 · 크루 성장. 미션 칸에서 바로 수첩을 열 수 있어요(기기에만 저장) |
| 관찰 사진 기록 | 사진 미션에 사진을 붙여 수첩 스탬프에 함께 보여 줘요. 사진은 서버로 보내지 않고 기기에만 |
| 보호자 한눈 보기 | 네 권역 바다 신호등 · 안전수칙 · 긴급 전화 · 공식 링크를 한 창에 |
| 휴대폰 아래 탭 | 휴대폰 폭에서는 웹도 앱처럼 아래 탭 다섯 개로 옮겨 다녀요 |
| 오늘의 바다 신호등 | 권역마다 지금 파도 · 바람 · 비 올 확률(Open-Meteo)을 신호등 색으로. 초록도 '안전'이 아니라 '주의해서 가능', 못 불러오면 '정보 없음 — 공식 안내 확인' |
| 오늘의 바다 낱말 | 불턱 · 테왁 · 구쟁기 · 물질 카드와, 해녀 삼춘 이야기 AI 생성 영상(영어 · 일본어 · 중국어 자막). 할머니 목소리는 영상이 시작되고 2초 뒤에 나와요 |
| 바다 친구 달력 | 마을어장 생물 조사 · 수협 위판 기록(공공데이터)으로 권역 × 계절별 바다 친구 |
| 쓰레기 줍기 게임 · 플로깅 | 쓰레기만 골라 줍는 게임, 어린이 플로깅 미션 체크리스트(효과음) |
| 금어기 퀴즈 | 수산자원관리법 시행령 별표의 금어기로 만든 퀴즈 |
| 바당이 플래너 | 하루 한 권역씩 일정을 짜 주고, 두 곳 사이 이동 어림 · 점심 식당(허니-팁으로 이어짐) · 비 오는 날 실내 코스 · 가까이 아이와 들르기 좋은 곳 · 공식 링크를 알려 줘요. 나이대(유아 · 초등 저학년 · 초등 고학년 · 중고등학생)는 머리말 나이대와 같은 값 |
| 바당이의 허니-팁 | 아이와 가기 좋은 제주 바다 음식과 식당(구글 지도 연결) |
| 목소리 | 바당이 · 크루 · 해녀 이모의 녹음 목소리 (대본: [docs/voice-script.md](docs/voice-script.md)) |
| 시작 · 마무리 인사 | 바당이 말풍선 인사를 문장마다 세 줄로(시작: 4개 언어, 마무리: 제주어). 글씨는 휴대폰 17px · 태블릿 19px · 큰 화면 21px 로 단계별 |

## 문서

| 문서 | 내용 |
|---|---|
| [구조와 설계](docs/architecture.md) | 어디에 무엇이 있고 왜 그렇게 나눴는지 |
| [API 명세](docs/api.md) | 서버 주소 · 요청 · 응답 모양 (바꾸면 이 문서를 먼저 고침) |
| [화면 · 디자인 기준](docs/design.md) | 색 · 모서리 · 글꼴 토큰 |
| [배포 안내](docs/deploy.md) | Supabase + Vercel에 올리는 순서 |
| [운영과 수정](docs/operations.md) | 올린 뒤 살펴보기 · 데이터 바꾸기 · 사고 대응 |
| [바당이 챗봇 기획](docs/badang-chat.md) | 챗봇 규칙 · 참고자료 3줄 |
| [해안 명소 AI 이미지](docs/coast-ai-images.md) | AI 실사화 이미지를 어떻게 만들고 어떻게 밝히는지 |
| [해녀 삼춘 영상](docs/haenyeo-video.md) | AI 생성 영상 만들기 · 지킬 것 |
| [모든 음성 대본](docs/voice-script.md) | 화면에서 나오는 소리를 글로 모은 것 |
| [시연 영상 대본](docs/demo-script.md) | 1인 3분 시연 시간표 |
| [개인정보 처리방침 · 동의서](docs/privacy-policy.md) | 동의 절차 · 처리방침 초안(웹 `/privacy`) |
| [앱 스토어 배포 튜토리얼](docs/store-publishing.md) | 구글 플레이 · 앱 스토어 가입 조건 · 비용 · 업로드 순서 |
| [고도화 기획](docs/upgrade-plan.md) | 지금 구조 분석 · 우선순위(P1~P3) · 기능별 설계 — 바다 신호등 · 명소 정보 · 나이대 미션 · 탐험 수첩 · 플래너 보강 · 사진 기록 · 보호자 한눈 보기 · 모바일, 합친 뒤 점검 |
| [관리자 안내](docs/admin-guide.md) | 관리자 화면에서 명소 · 사용자를 다루는 법 |
| [스토어 등록 문구 초안](docs/store-listing-draft.md) | 앱 스토어 설명 · 스크린샷 문구 초고 |
| [체크리스트](docs/CHECKLIST.md) | 기능마다 테스트 · 실제 실행 · 화면 확인 결과 (확인하지 못한 것은 ⏳) |
| [일차별 진행](docs/steps.md) · [코드 분석 기록](docs/code-analysis-2026-11-20.md) | 수업 진행과 분석 기록 |
| [사진 출처](docs/photo-credits.md) | 사진 저작자 · 라이선스 |

## 브랜치

내 작업은 **`my-jeju`** 브랜치에 있습니다(배포도 이 브랜치). `main` · `step-1` ~ `step-7` 은 강사 샘플 「제주 한 바퀴」의 완성본과 일차별 상태로, 수업을 다시 따라갈 때 씁니다(쓰는 방법은 [docs/steps.md](docs/steps.md)).

| 브랜치 | 무엇 |
|---|---|
| `my-jeju` | 꼬마 탐험대 — 이 README 가 설명하는 내 프로젝트 |
| `main` | 강사 샘플 완성본 |
| `step-1` ~ `step-7` | 강사 샘플의 일차별 상태 |

## 지키는 규칙

더 자세한 규칙은 [AGENTS.md](AGENTS.md).

1. **화면은 DB · AI · 외부 API를 직접 부르지 않고 서버를 거칩니다.** Supabase는 화면에서 구글 로그인에만 씁니다.
2. **비밀 키는 `api/.env` 에만 둡니다.** `.env` · `.env.local` · `env.json` 은 git에 올리지 않고, 새 변수는 `*.example` 파일에 이름만 적습니다. `NEXT_PUBLIC_` 변수에 비밀 값을 넣지 않습니다.
3. **일정에는 DB에 있는 장소만 넣습니다.** AI가 지어낸 장소는 버립니다.
4. **운항 · 요금 · 개방은 추측하지 않고 공식 링크로 안내**하고, 안전 · 건강 · 법규는 일반 정보만 주며 "현장 안내와 전문가 확인이 우선"이라고 말합니다. 해녀 작업장 · 마을어장 · 보호구역은 보기만 합니다.
5. **AI로 만든 이미지 · 영상은 "AI 생성"이라고 밝힙니다.** 제주어 대사는 감수 전 초안이라고 함께 적습니다.

## 다시 열었을 때 — 10분 튜토리얼

오랜만에 이 저장소를 열었을 때, 이 순서대로 하면 내 PC에서 다시 돌려 볼 수 있어요. (새 PC라서 `.venv` · `node_modules` 가 아예 없으면 아래 [처음 실행하기](#처음-실행하기)부터 하세요.)

**1. 최신 코드 받기** — VS Code 터미널(PowerShell)에서

```powershell
cd C:\work\jeju\jeju-hanbakwi
git switch my-jeju
git pull
```

**2. 비밀 값 파일이 있는지 보기** — git 에 올리지 않는 파일이라 PC마다 따로 있어야 합니다.

| 파일 | 없으면 |
|---|---|
| `api/.env` | `copy api\.env.example api\.env` 후 값 채우기 (키는 Supabase · Google AI Studio 화면에서 다시 복사) |
| `web/.env.local` | `start.cmd` 가 알아서 만들어 줍니다 (서버 주소 `localhost:8000`) |
| `app/env.json` | 앱을 돌릴 때만 — `copy app\env.example.json app\env.json` |

**3. 한 번에 켜기** — Docker Desktop 이 설치되어 있어야 합니다.

```powershell
.\start.cmd
```

DB(Docker) → 서버(8000) → 웹(3000)이 차례로 켜집니다. 처음이면 `npm install` 도 함께 해요.

**4. 화면 확인**

| 무엇 | 주소 |
|---|---|
| 웹 | http://localhost:3000 |
| 서버가 살아 있는지 | http://localhost:8000/health → `{"status":"ok"}` |
| 서버 주소 목록 · 직접 눌러 보기 | http://localhost:8000/docs |

**5. 앱도 보고 싶으면** — 서버를 켠 채로 새 터미널에서

```powershell
cd app
flutter pub get
flutter run -d chrome --dart-define-from-file=env.json
```

**6. 고쳤다면 검사 → 커밋** — [검사](#검사)의 명령이 모두 통과한 뒤 커밋 · 푸시하고, [docs/CHECKLIST.md](docs/CHECKLIST.md) 표를 갱신합니다.

**7. 끄기**

```powershell
.\stop.cmd
```

> 막히면: 8000 · 3000 번이 이미 쓰이고 있으면 `stop.cmd` 로 끄고 다시 켭니다. Docker 가 안 켜지면 Docker Desktop 을 먼저 실행하세요. 배포 주소에 바뀐 내용이 안 보이면 [배포](#배포)를 다시 합니다(Vercel 무료 계정은 하루 배포 100회까지).

## 처음 실행하기

> **빠른 시작(Windows)**: 저장소 맨 위에서 `.\start.cmd` 로 켜고 `.\stop.cmd` 로 끕니다(DB · 서버 · 웹을 한 번에, 처음엔 설치도 함). 아래 1~4는 직접 하나씩 하는 방법이에요.

준비물: Node.js 22 이상, Python 3.12 이상, Flutter(앱을 돌릴 때), 폴더는 `C:\work\jeju-hanbakwi` 처럼 **영문 경로**에 두세요.

### 1. DB 만들기

- **진짜 Supabase**: SQL Editor에서 [`supabase/migrations/`](supabase/migrations)의 파일을 **번호순(001 → 011)** 으로 실행하고, [`supabase/seed_coast_spots.sql`](supabase/seed_coast_spots.sql) · [`seed_missions.sql`](supabase/seed_missions.sql) · [`seed_sea_life.sql`](supabase/seed_sea_life.sql) 로 데이터를 넣습니다. 007 · 010 을 빼면 해안 명소의 주의 · 공식 링크 · 정보 카드 칸이 비어요.
- **내 PC 연습용(Docker)**: `docker compose -f dev/docker-compose.yml up -d` (구글 로그인은 진짜 Supabase가 필요합니다. 자세한 것은 [dev/docker-compose.yml](dev/docker-compose.yml) 머리말).

### 2. 서버 (api)

```bash
cd api
python -m venv .venv
.venv/Scripts/activate        # macOS · Linux: source .venv/bin/activate
pip install -r requirements-dev.txt
copy .env.example .env        # 값을 채웁니다 (SUPABASE_URL · SUPABASE_SERVICE_ROLE_KEY 등)
uvicorn main:app --reload     # http://localhost:8000/docs
```

`GEMINI_API_KEY` 를 비워도 서버는 돌고, 바당이 챗봇만 AI 없이 정해진 안내를 보여 줍니다.

### 3. 웹 (web)

```bash
cd web
copy .env.local.example .env.local    # NEXT_PUBLIC_API_URL=http://localhost:8000 등
npm install
npm run dev                           # http://localhost:3000
```

### 4. 앱 (app)

```bash
cd app
copy env.example.json env.json        # API_URL 을 채웁니다 (안드로이드 에뮬레이터는 http://10.0.2.2:8000)
flutter run --dart-define-from-file=env.json
```

앱을 켜기 전에 서버를 먼저 켜세요. 더 자세한 것은 [app/README.md](app/README.md).

## VS Code 에서 작업하기

1. VS Code 에서 **이 저장소 폴더 하나**를 엽니다(`파일 > 폴더 열기`). 오른쪽 아래 "권장 확장 설치"를 누릅니다.
2. `Ctrl+Shift+P` → `Tasks: Run Task` 에서 고릅니다.

| 작업 | 하는 일 |
|---|---|
| 웹 실행 (web · localhost:3000) | 웹 개발 서버를 띄움 (서버는 `start.cmd` 나 위 2번으로 먼저 켜 둠) |
| 검사: 웹 (lint · 타입 · 테스트) | 고친 뒤 깨진 곳이 없는지 확인 |

3. 앱은 터미널에서 실행합니다 — 크롬: `flutter run -d chrome --dart-define-from-file=env.json`, 에뮬레이터: 에뮬레이터를 먼저 켜고 `flutter run --dart-define-from-file=env.json`.

## 검사

고친 뒤에는 아래가 모두 통과해야 합니다.

| 어디 | 명령 |
|---|---|
| 서버 | `cd api && .venv/Scripts/python -m pytest -q` |
| 웹 | `cd web && npm run lint && npx tsc --noEmit && npm test && npm run build` |
| 앱 | `cd app && flutter analyze && flutter test` |

VS Code에서는 `Ctrl+Shift+P` → `Tasks: Run Task` 의 "웹 실행"과 "검사: 웹"을 쓸 수 있어요.

## 실측 점검 — 서버와 DB 가 정말 연결됐는지

단위 테스트(`pytest`)는 가짜 DB 로 논리를 보고, 실측 점검은 **켜져 있는 서버를 실제로 불러** DB 와 외부 서비스까지 다녀온 결과를 봅니다.

```bash
curl http://localhost:8000/health                      # {"status":"ok"}
curl http://localhost:8000/coast-spots?region=east     # DB: 동쪽 해안 명소
curl http://localhost:8000/sea-life?region=south       # DB: 남쪽 바다 친구 요약
curl http://localhost:8000/sea-conditions              # 외부: Open-Meteo 바다 신호등 (fetched_at 이 null 이면 못 불러온 것)
```

배포한 서버는 `localhost:8000` 자리에 배포 주소를 넣습니다. 바당이 챗봇(`POST /kid-trip/chat`)은 Gemini 키가 있을 때만 AI 답을 줍니다.

## 데이터 가져오기

해안 명소 26곳은 직접 만든 자료(`supabase/coast_spots.json` → `seed_coast_spots.sql`)이고, 바다 친구 달력은 공공데이터를 받아 **권역 × 계절로 요약**해 넣습니다.

```bash
cd api
python -m tools.fetch_fish        # 수협 위판 기록 → api/data/raw/fish.csv (FISH_API_KEY 필요)
python -m tools.build_sea_life    # 마을어장 조사 CSV(+물고기) → supabase/sea_life_stats.json · seed_sea_life.sql
```

마을어장 조사 원본(15110779 해조류 · 15110776 저서동물)은 공공데이터포털에서 받아 `api/data/raw/` 에 두며, 원본은 git 에 올리지 않습니다. 만든 SQL 은 Supabase SQL Editor 에서 실행합니다.

## 배포

[docs/deploy.md](docs/deploy.md) 순서대로 **DB → 서버 → 웹** 으로 올립니다(앞 단계의 주소가 뒤 단계의 설정 값이 됩니다). 서버는 `api/`, 웹은 `web/` 를 Vercel 프로젝트의 Root Directory로 지정합니다.

```bash
cd api && npx vercel deploy --prod --yes
cd ../web && npx vercel deploy --prod --yes
```

앱(Flutter 웹 빌드)은 빌드한 폴더를 올립니다. `build/web` 안에 Vercel 연결 폴더(`.vercel`)가 없으면 먼저 `vercel link` 로 기존 프로젝트에 이어야 같은 주소(kkoma-tamheomdae-app)로 올라갑니다. 잇지 않고 올리면 이름이 `web` 인 새 프로젝트가 생겨요.

```bash
cd app
flutter build web --release --dart-define=API_URL=https://jeju-hanbakwi-api-rho.vercel.app
cd build/web
npx vercel link --yes --project kkoma-tamheomdae-app   # .vercel 이 없을 때만
npx vercel deploy --prod --yes
```

배포 뒤에는 `https://<서버 주소>/health`(`{"status":"ok"}`)와 `/coast-spots`(26곳이 오면 DB 도 연결됨)로 확인합니다. `/status` 는 아직 없는 주소입니다([docs/api.md](docs/api.md) '계획' 표, [docs/operations.md](docs/operations.md)).

## 내 주제로 바꾸기

| 바꾸는 것 | 고치는 파일 |
|---|---|
| 서비스 이름 · 문구 | `web/src/lib/brand.ts`, `app/lib/brand.dart` |
| 색 · 모서리 · 글꼴 | `web/src/app/globals.css`, `app/lib/theme.dart` ([docs/design.md](docs/design.md)) |
| 해안 명소 데이터 | `supabase/coast_spots.json` → `seed_coast_spots.sql` |
| 일정 짜는 규칙 | `api/services/kid_trip.py` |
| 챗봇 역할 · 규칙 | `api/services/badang_chat.py` 의 `SYSTEM` |

## 쓰는 외부 서비스와 자료

모두 무료 등급이거나 공공데이터입니다.

- Supabase(DB · 구글 로그인), Vercel(배포), Google Gemini(바당이 챗봇), Open-Meteo(바다 신호등 — 키 없음)
- 공공데이터포털 마을어장 생태환경 조사(15110779 · 15110776), 수협 위판 기록(15059417)
- 국가법령정보센터 수산자원관리법 시행령 별표(금어기)
- 한국해양교통안전공단 · 기상청 · 국립해양조사원 · 제주관광공사 · 제주어왓 (공식 링크로만 안내)
- AI 생성 이미지 · 영상(실제 촬영 아님) — 이용 범위와 출처는 화면 아래쪽 안내와 [docs/coast-ai-images.md](docs/coast-ai-images.md), [docs/haenyeo-video.md](docs/haenyeo-video.md) 참고
