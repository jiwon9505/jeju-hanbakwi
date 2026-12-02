# 꼬마 탐험대 — 앱 (Flutter)

웹(`web/`)의 **꼬마 탐험대 · 제주 바다 암호해독**을 휴대폰 앱으로 옮긴 것입니다.
제주 해안의 포구 · 항 · 해변을 돌며 해녀의 제주어 바다 낱말을 만나는 어린이 길잡이예요.

## 실행 방법

```bash
flutter pub get
cp env.example.json env.json        # Windows PowerShell 은 copy 를 쓰세요
flutter run --dart-define-from-file=env.json                 # 안드로이드 에뮬레이터
flutter run -d chrome --dart-define-from-file=env.json       # 크롬
```

### 안드로이드 에뮬레이터로 실행 (처음 한 번 준비)

Flutter 3.50 은 Gradle 9.3.1 이상이 필요해서 `android/` 는 Gradle 9.5.0 · AGP 9.3.1 을 씁니다.

```bash
flutter doctor                      # Android toolchain 이 [√] 인지 확인
flutter config --jdk-dir="<JDK 17 또는 21 폴더>"   # Android Studio 의 JDK 가 맞지 않을 때만
flutter emulators                   # 만든 에뮬레이터 목록 (예: Pixel_4)
flutter emulators --launch Pixel_4  # 에뮬레이터 켜기
flutter devices                     # emulator-5554 가 보이면 준비 끝
flutter run -d emulator-5554 --dart-define-from-file=env.json
```

첫 빌드는 Gradle · NDK 를 내려받느라 몇 분 걸립니다. 실행 중 `r` 은 다시 그리기(핫 리로드), `R` 은 처음부터, `q` 는 끝내기.

## 설정 값 (`env.json`)

- `API_URL`: 서버(FastAPI) 주소. 에뮬레이터는 `http://10.0.2.2:8000`, 크롬은 `http://localhost:8000`(10.0.2.2 를 적어도 크롬에서는 자동으로 바꿈), 배포 서버는 그 주소.

비밀 값은 없습니다. 앱은 서버의 공개 주소(`/coast-spots` · `/sea-life` · `/closed-seasons`)만 부릅니다.

## 화면 (하단 탭 다섯 개)

웹은 한 페이지를 내려 보지만, 앱은 웹의 메뉴를 하단 탭으로 나눴습니다.

| 탭 | 웹의 구역 | 서버 |
|---|---|---|
| 홈 | 제목 · 크루 네 장 | — |
| 해안 지도 | 핵심 구성 1 — 4대 권역 해안 | `/coast-spots` (그림 · 출처) |
| 바다 낱말 | 핵심 구성 2 — 낱말 카드 · 해녀 이야기 · 그림 영상 | — |
| 바닷속 친구 | 핵심 구성 3 — 바닷속 친구 달력 · 금어기 퀴즈 | `/sea-life` · `/closed-seasons` |
| 약속 · 안내 | 핵심 구성 4 · 5 — 지킬 것 · 공식 안내 · 쓰레기 줍기 게임 | — |

처음에는 시작 화면(배를 탄 바당이)이 뜨고, 위 막대에서 언어(한국어 · EN · 日本語 · 中文)를 바꿀 수 있습니다.

## 웹의 문구 · 그림을 가져오는 방법

네 언어 문구와 직접 그린 그림은 **웹이 원본**입니다. 앱에서 따로 고치지 말고, 웹을 고친 뒤 아래를 실행해 다시 가져옵니다.

```bash
cd web && npm ci && cd ..
node app/tool/export_web_content.mjs
```

- `assets/explorer/content.json` — 네 언어 문구, 해안 명소, 바다 낱말, 크루, 가까운 어린이 갈 곳, 영상 자막 …
- `assets/explorer/art/*.svg` — 크루 · 바당이 · 물질 도구 · 해녀 영상 장면(컷마다 한 장) · 게임 그림
- `assets/coast/*.svg` — 해안 명소 그림. 서버가 `/coast/C001.svg` 처럼 알려 주면 앱은 이 파일을 엽니다(웹 서버를 켜지 않아도 그림이 나오게).

`test/content_test.dart` 가 그림 파일이 빠지지 않았는지 확인합니다.

## 검사 명령

```bash
flutter analyze   # 정적 분석
flutter test      # 단위 · 위젯 테스트
```

## 폴더 안내 (`lib/`)

| 폴더 · 파일 | 하는 일 |
|---|---|
| `main.dart`, `app.dart` | 시작점 · 기본 틀(테마, 시작 화면 → 탭 화면). `app_scope.dart` 는 문구 · 서버 자료 · 음성 · 탭 이동을 꺼내 쓰는 통로 |
| `screens/` | 시작 화면, 탭 틀(`explorer_shell.dart`), `tabs/` 의 다섯 탭 |
| `widgets/` | 여러 곳이 쓰는 조각: 굵은 테두리 상자 · 단추(`kid_ui.dart`), 지도, 사진, 그림 영상, 금어기 퀴즈, 게임 |
| `controllers/` | 상태: 서버 불러오기(`load_controller`), 그림 영상 재생, 쓰레기 줍기 한 판 |
| `logic/` | 화면 없이 시험하는 계산(웹 `lib/*.ts` 와 같은 규칙): 해안 · 바닷속 친구 · 금어기 · 게임 · 영상 시간 |
| `models/` | 문구 파일(`explorer_content.dart`), 언어(`lang.dart`), 서버 응답 모양(`server_data.dart`) |
| `api/api_client.dart` | 서버와 통하는 **유일한 문**. 화면과 컨트롤러는 http 를 직접 부르지 않음 |
| `speech.dart` | 소리 내어 읽기(기기 음성). 테스트에서는 `SilentSpeaker` |
| `config.dart`, `brand.dart`, `theme.dart` | 설정 값 / 서비스 이름 · 앱에만 있는 문구 / 색 · 모서리(웹 `globals.css` 의 kid 색과 같은 값) |

## 이걸 바꾸려면 어디를 고치나

| 바꾸고 싶은 것 | 고칠 곳 |
|---|---|
| 화면 문구(네 언어), 해안 명소, 낱말, 크루 | 웹 `web/src/lib/explorer-*.ts` → `node app/tool/export_web_content.mjs` |
| 그림 | 웹 `web/src/components/explorer/*.tsx` → 같은 도구로 다시 가져오기 |
| 색, 모서리 | `lib/theme.dart` (`KidColors`, `KidRadius`) — 웹 `globals.css` 와 같은 값으로 |
| 하단 탭 | `lib/screens/explorer_shell.dart` |
| 새 서버 주소 | ① `docs/api.md` ② `lib/models/server_data.dart` ③ `lib/api/api_client.dart` ④ `test/controllers_test.dart` |

## 웹과 다른 점

- 배경음악과 효과음(퐁 · 띠용 · 딩동댕, 웹 Web Audio)은 옮기지 않았습니다.
- 그림 속 움직임(웹 CSS 애니메이션)은 컷이 바뀔 때 겹쳐 넘어가기 · 배 흔들림 · 꽃게 걸음 · 눌렀을 때 통 튀기로 대신했습니다. 기기에서 움직임 줄이기를 켜면 멈춥니다.
- 글꼴은 웹의 Black Han Sans · Do Hyeon 대신 앱에 들어 있는 Pretendard 굵은 글씨를 씁니다.
