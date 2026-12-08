# 제출물 — 「꼬마 탐험대 — 제주 바당 비밀 낱말」 최종평가 제출자료

최종평가 제출 항목 4종과 GitHub 코드를 한곳에서 볼 수 있게 모은 폴더입니다 (2026-12-08 로컬 실측 기준).

| 번호 | 제출 항목 | 파일 · 주소 | 설명 |
|---|---|---|---|
| 1 | 기능 구현 · 소개 영상 | [▶ 바로 재생](https://cdn.jsdelivr.net/gh/jiwon9505/jeju-hanbakwi@fdaf1259d32f0f2984f5a6785c70455754e7242b/portfolio/kkoma_intro.mp4) · [파일](kkoma_intro.mp4) | **2분 59초**, 발표 대체 영상 (1280×720, 한국어 음성 해설 · 큰 돌담체 자막, 2026-12-08 로컬 실측판). 인사 · 이름 → 주제(트윈쉽스 관광) · 목차 · 목적 · 도입 배경 → 시작 세 줄 인사 · 해안 명소 26곳 · 바다 신호등 · 탐험 미션 · 사진 미션 → 탐험 수첩 관찰 사진(기기에만 저장) · 낱말 카드 · 해녀 영상(2초 뒤 목소리) · 바닷속 친구 달력 · 쓰레기 줍기 · 약속 · 허니팁 · 플래너(동의 → 일정) · 4개 언어 · Flutter 앱 · 테스트 601건 · 마무리 인사 |
| 2 | 포트폴리오 PDF | [kkoma_portfolio.pdf](kkoma_portfolio.pdf) | 16:9 **43쪽** (PPTX 를 그대로 내보낸 PDF, 학교안심 돌담체). 개요 · 아키텍처 · 유스케이스 · 화면 · DB(001~011) · API(22개) · 12-07 최종 고도화 · 테스트 601건 · 실측 테스트 ①(12-07 배포) · ②(12-08 로컬) · 스토어 준비 |
| 3 | Vercel 배포 주소와 QR 코드 | 웹 <https://kkoma-tamheomdae.vercel.app> · 앱 <https://kkoma-tamheomdae-app.vercel.app> · 서버 <https://jeju-hanbakwi-api-rho.vercel.app/docs> · [qr_web.png](qr_web.png) · [qr_app.png](qr_app.png) · [qr_api.png](qr_api.png) | 휴대폰 카메라로 QR을 비추면 바로 열림. 웹은 2026-12-08 보조 Vercel 계정으로 같은 주소에 최신본 배포, 앱 최신본은 한도가 풀린 뒤 배포 |
| 4 | 포트폴리오 PPTX | [kkoma_portfolio.pptx](kkoma_portfolio.pptx) | 16:9, **43장**, 글꼴은 모두 학교안심 돌담체. 12-08 로컬 실측 숫자로 갱신 + 38장 '실측 테스트 ② 로컬 서버 · 웹 · 앱'(표 + 화면 캡처 3장) 추가 |
| 5 | GitHub 코드 | <https://github.com/jiwon9505/jeju-hanbakwi/tree/my-jeju> | `my-jeju` 브랜치 (웹 · 앱 · 서버 · DB · 문서 전체) |

| 웹 서비스 (Next.js) | 앱 웹 빌드 (Flutter) | 서버 API 문서 (FastAPI) |
|:---:|:---:|:---:|
| ![웹 QR](qr_web.png) | ![앱 QR](qr_app.png) | ![API QR](qr_api.png) |
| [kkoma-tamheomdae.vercel.app](https://kkoma-tamheomdae.vercel.app) | [kkoma-tamheomdae-app.vercel.app](https://kkoma-tamheomdae-app.vercel.app) | [jeju-hanbakwi-api-rho.vercel.app/docs](https://jeju-hanbakwi-api-rho.vercel.app/docs) |

## 참고 안내
- GitHub 는 저장소 안의 mp4 를 파일 페이지에서 재생하지 않습니다. 표의 **"▶ 바로 재생"** 을 누르면 브라우저에서 바로 재생됩니다(내려받으려면 "파일" → 다운로드).
- 영상의 음성 해설은 테왁이 · 바당이 캐릭터와 같은 톤(`ko-KR-InJoonNeural +0Hz`, `1.20배` 리샘플링, 3분 안에 맞추려 말 속도 `1.06배`)의 무료 한국어 합성 음성으로 제작했고, 자막은 학교안심 돌담체(44 · 36px)이며, 배경음악은 경쾌한 제주 바다 탐험 분위기의 **100% 창작 오리지널 우쿨렐레 · 마림바 BGM(116 BPM, CC0)**을 은은하게 깔았습니다(시연 대본: [docs/demo-script.md](../docs/demo-script.md)).
- 반영된 기능: 해안 명소 26곳(대표 포구 4곳 추가) · 오늘의 바다 신호등 · 보호자 한눈 보기 · 나이대별 탐험 미션 156개 · 탐험 수첩 · 기기 저장 관찰 사진 · 플래너 보강 · 커서 페이징(`/explore`) · 관리자 모드(`/admin` + AI 비서) · 캐릭터 맞춤 자연 목소리 12개 · 앱 스토어 준비물 · 테스트 총 **601건**(`pytest 149` · `vitest 276` · `flutter test 176`, 2026-12-08 로컬).
- 2026-12-08 Vercel 무료 계정의 하루 배포 한도(100회)에 걸려, 웹은 보조 계정으로 같은 주소(`kkoma-tamheomdae.vercel.app`)에 다시 배포했습니다. 앱 최신본은 한도가 풀린 뒤 배포합니다. 로컬 서버 · Docker DB 에서 전체 기능을 확인했고, 확인하지 못한 것은 [docs/CHECKLIST.md](../docs/CHECKLIST.md)에 ⏳ 로 남겼습니다.
- 화면 캡처: [screen_main.png](screen_main.png) · [screen_spots.png](screen_spots.png) · [screen_haenyeo.png](screen_haenyeo.png) (1280×800, 2026-12-08 로컬 웹)
