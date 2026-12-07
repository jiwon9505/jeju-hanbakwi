# 앱 스토어 배포 튜토리얼 — 구글 플레이 · 앱 스토어

Flutter 앱(`app/`)을 스토어에 올리려면 **가입 조건 · 비용 · 업로드 조건**을 먼저 맞춰야 합니다.
스토어 등록 문구 초고 · 그래픽 자산 · 비어 있는 항목 점검표는 [store-listing-draft.md](store-listing-draft.md) 에 함께 정리해 두었습니다.
(2026-12-07 갱신. 금액 · 정책은 자주 바뀌니 제출 전에 공식 안내를 다시 보세요.)

## 한눈에 비교

| | 구글 플레이(안드로이드) | 앱 스토어(iOS) |
|---|---|---|
| 개발자 등록비 | **한 번 25달러** | **해마다 99달러**(비영리 · 학교 · 정부는 면제 신청 가능). 안 내면 앱이 내려가요 |
| 가입 조건 | 구글 계정, 본인 확인(신분증), 개인 또는 조직 계정 | Apple ID(2단계 인증), 본인 확인, 개인 또는 조직(조직은 D-U-N-S 번호) |
| 심사 전 조건 | **개인 계정(2023-11-13 이후 가입)은 12명 이상이 14일 연속 참여한 비공개 테스트 뒤에 정식 출시 신청**. 조직 계정은 면제 | 없음(대신 TestFlight 로 먼저 시험해 볼 수 있어요) |
| 빌드에 필요한 것 | Windows · Mac · Linux 모두 가능 | **Mac + Xcode 필수** (2026-04-28부터 iOS 26 SDK = Xcode 26 이상으로 빌드) |
| 올리는 파일 | `.aab`(앱 번들) | Xcode 로 `.ipa` 보관 → App Store Connect 업로드 |
| 필수 제출물 | 개인정보 처리방침 **주소(URL)**, '데이터 보안' 양식, 콘텐츠 등급 설문, 스크린샷 · 아이콘 · 소개 글 | 개인정보 처리방침 **주소(URL)**, '앱 개인정보' 항목, 연령 등급, 스크린샷 · 소개 글 |
| 심사 | 보통 수 시간~수 일 | 보통 1~2일(거절되면 수정 후 재제출) |

출처: [구글 플레이 앱 테스트 조건](https://support.google.com/googleplay/android-developer/answer/14151465), [Apple 개발자 프로그램 가입](https://developer.apple.com/support/enrollment/), [Apple 업로드 최소 요구사항](https://developer.apple.com/news/?id=12346). 구글 플레이의 목표 API 수준(target API)은 해마다 올라가니 Play Console 의 안내를 따르세요(확인하지 못해 ⏳).

### 어린이 앱이라서 더 챙길 것
- 대상 연령에 **만 13세 이하(어린이)** 를 넣으면 구글 플레이 *가족 정책*, 앱 스토어 *키즈 카테고리* 규칙이 붙어요. 광고 · 분석 도구 · 외부 링크 · 개인정보 수집이 엄격히 제한돼요.
- 이 앱은 외부 링크(공식 누리집 · 구글 지도)가 있어요. 키즈 카테고리는 외부 링크 앞에 **보호자 확인 장치**를 요구하니, 처음엔 "전체 이용가 일반 앱(어린이 전용 아님)"으로 올리고 대상 연령을 보호자(성인)로 적는 쪽이 쉬워요.
- 개인정보: 앱에서 글을 보내는 기능은 동의 절차가 있어요. 처리방침은 [privacy-policy.md](privacy-policy.md) 를 웹 주소(`/privacy`)로 공개해 스토어에 넣으세요.

## 올리기 전에 이 저장소에서 바꿀 것

| 할 일 | 위치 | 이유 |
|---|---|---|
| 앱 고유 ID 정하기 | `app/android/app/build.gradle.kts` 의 `applicationId` (지금 `com.goldmagnet.jeju_hanbakwi`) | 스토어에서 **한 번 올리면 못 바꿔요.** 내 도메인 · 이름으로 정하세요 |
| 버전 올리기 | `app/pubspec.yaml` 의 `version: 1.0.0+1` | `+` 뒤 숫자(빌드 번호)는 올릴 때마다 커져야 해요 |
| 앱 아이콘 | `flutter_launcher_icons` 패키지(설치 전 협의) 또는 직접 교체 | 512×512(구글) · 1024×1024(애플) 원본 필요 |
| 서버 주소 | `app/env.example.json` → `env.json` 의 `API_URL` | 배포 서버 `https://jeju-hanbakwi-api-rho.vercel.app` |
| 서명 키 | 아래 1단계 | 서명 안 한(debug) 앱은 업로드 거부 |

## 안드로이드 — 구글 플레이

### 1. 서명 키 만들기 (한 번만, 잃어버리면 업데이트 불가 → 백업)
```powershell
keytool -genkey -v -keystore $env:USERPROFILE\kkoma-upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload
```
`app/android/key.properties` 를 만들어요(**git 에 올라가지 않아요** — `.gitignore` 에 있음):
```
storePassword=만든_비밀번호
keyPassword=만든_비밀번호
keyAlias=upload
storeFile=C:\\Users\\사용자이름\\kkoma-upload.jks
```
`build.gradle.kts` 는 이 파일이 있으면 릴리스를 이 키로 서명하고, 없으면 debug 키(개발용)로 만들어요.

### 2. 앱 번들 만들기
```powershell
cd app
flutter build appbundle --release --dart-define-from-file=env.json
```
결과: `app/build/app/outputs/bundle/release/app-release.aab`

### 3. Play Console 에서
1. <https://play.google.com/console> 에서 개발자 계정 등록(25달러, 신분 확인).
2. **앱 만들기** → 이름 · 언어 · 무료/유료 선택.
3. **앱 콘텐츠**: 개인정보 처리방침 URL, 광고 여부, 콘텐츠 등급 설문, 대상 연령, **데이터 보안** 양식(이 앱: 플래너에 쓴 글을 서버로 전송 · 저장 안 함 · 암호화 전송).
4. **스토어 등록정보**: 소개 글, 아이콘 512, 대표 이미지 1024×500, 휴대폰 스크린샷 2장 이상.
5. **테스트 → 비공개 테스트**: `.aab` 업로드 → 테스터 12명 이메일(구글 계정) 등록 → **14일 연속 유지**.
6. 14일 뒤 **프로덕션 액세스 신청** → 승인되면 **프로덕션 → 새 버전** 으로 `.aab` 올려 심사 제출.

## iOS — 앱 스토어

> 이 저장소 `app/` 에는 `ios/` 폴더가 아직 없어요. Mac 에서 `cd app && flutter create --platforms=ios .` 로 만들고 커밋하세요(기존 파일은 건드리지 않아요). Windows 만 있으면 iOS 빌드는 불가능해서, Mac 이 없다면 클라우드 빌드(Codemagic 등)를 쓰는 방법이 있어요(외부 서비스라 쓰기 전 협의).

1. <https://developer.apple.com/programs/enroll/> 에서 가입(99달러/년).
2. Mac 에서 Xcode 26 이상 설치 → `app/ios/Runner.xcworkspace` 열기 → *Signing & Capabilities* 에서 팀 선택, **Bundle Identifier** 정하기(바꾸면 안 돼요).
3. <https://appstoreconnect.apple.com> → **나의 앱 → +** 로 앱 레코드 만들기(이름 · 번들 ID · SKU).
4. 빌드 · 업로드:
   ```bash
   cd app
   flutter build ipa --release --dart-define-from-file=env.json
   ```
   `build/ios/ipa/*.ipa` 를 **Transporter** 앱으로 올리거나, `open build/ios/archive/Runner.xcarchive` → Xcode *Distribute App*.
5. **TestFlight** 로 먼저 시험(가족 · 친구 초대) → 문제 없으면 **App Store** 탭에서 버전 정보 · 스크린샷 · 개인정보 처리방침 URL · **앱 개인정보** · 연령 등급 입력 → 빌드 선택 → **심사에 제출**.
6. 앱이 "로그인 필요"라면 심사용 테스트 계정을 심사 메모에 적어야 해요(이 앱은 로그인 없이 쓸 수 있어 해당 없음).

## Aside 도구로 스토어 등록 편하게 진행하기 (7-4)

Google Play Console 과 App Store Connect 는 모두 웹 브라우저 화면입니다. 준비물을 일일이 손으로 옮기지 않고 **Aside** 같은 브라우저 보조 도구를 활용하면 로그인 이후의 등록 과정을 빠르게 정리할 수 있습니다.

1. 브라우저에서 Play Console / App Store Connect 에 **본인이 직접 로그인**합니다(결제 · 본인 인증 · 약관 동의 · 최종 심사 제출은 직접 클릭).
2. [store-listing-draft.md](store-listing-draft.md) 와 `docs/store/` 의 아이콘 · 그래픽 이미지 · 스크린샷 4장을 열어 두고, Aside 에게 다음을 시킵니다:
   - 스토어 등록 화면에 앱 이름 · 짧은 설명(69자) · 자세한 설명 · 검색 키워드 초고 채우기
   - 아직 비어 있는 필수 항목을 찾아 목록으로 정리하기
   - 제출 후 심사 상태 확인하기

## 자주 거절되는 이유
- 개인정보 처리방침 주소가 열리지 않거나 앱 · 스토어의 개인정보 답변과 처리방침이 서로 다름 → `docs/privacy-policy.md` 와 같은 내용으로 맞추세요.
- 심사자가 눌렀을 때 서버가 꺼져 있음(앱이 죽거나 빈 화면) → 서버 켜짐 확인, 오류 상태 화면은 이미 있음.
- 스크린샷이 실제 앱과 다름 · AI 생성 이미지 표시 누락(이 앱은 'AI 생성' 표시를 화면에 둠).
- 어린이 앱인데 외부 링크 · 분석 도구가 보호자 확인 없이 있음.

## 확인 상태
- ⏳ 실제 스토어 계정 · 업로드는 하지 않았어요(계정 · 비용이 필요한 일).
- ⏳ `flutter build appbundle` 서명 설정은 키 파일 없이 debug 로 되돌아가는 경로만 확인했어요(아래 CHECKLIST).
- ⏳ 구글 플레이 목표 API 수준 · Apple 키즈 카테고리 세부 규칙은 공식 문서에서 다시 확인 필요.
