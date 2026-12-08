# 제출물 — 「꼬마 탐험대 — 제주 바당 비밀 낱말」 최종평가 제출자료

최종평가 제출 항목 4종과 GitHub 코드를 한곳에서 볼 수 있게 모은 폴더입니다 (2026-12-07 기준 · 내일 배포 예정 기능 전체 반영).

| 번호 | 제출 항목 | 파일 · 주소 | 설명 |
|---|---|---|---|
| 1 | 기능 구현 · 소개 영상 | [kkoma_intro.mp4](kkoma_intro.mp4) | **2분 50초** (1280×720, 한국어 음성 해설 · 돌담체 자막, 2026-12-08 로컬 실측판). 시작 세 줄 인사 · 해안 명소 26곳 · 바다 신호등 · 탐험 미션 · 사진 미션 → 탐험 수첩 관찰 사진(기기에만 저장) · 낱말 카드 · 해녀 영상(2초 뒤 목소리) · 바닷속 친구 달력 · 쓰레기 줍기 · 약속 · 허니팁 · 플래너(동의 → 일정) · 4개 언어 · Flutter 앱 · 테스트 601건 · 마무리 인사 |
| 2 | 포트폴리오 PDF | [kkoma_portfolio.pdf](kkoma_portfolio.pdf) | A4 **31쪽**. 개요 · 아키텍처 · 유스케이스 · 화면 · DB(001~011) · API(22개) · 12-07 최종 고도화 · 테스트 582건 · 스토어 준비 · QR 코드 |
| 3 | Vercel 배포 주소와 QR 코드 | 웹 <https://kkoma-tamheomdae.vercel.app> · 앱 <https://kkoma-tamheomdae-app.vercel.app> · 서버 <https://jeju-hanbakwi-api-rho.vercel.app/docs> · [qr_web.png](qr_web.png) · [qr_app.png](qr_app.png) · [qr_api.png](qr_api.png) | 휴대폰 카메라로 QR을 비추면 바로 열림 (2026-12-08 프로덕션 일괄 재배포 예정) |
| 4 | 포트폴리오 PPTX | [kkoma_portfolio.pptx](kkoma_portfolio.pptx) | 16:9, **42장**. 발표용 슬라이드(기존 38장 최신화 + 12-07 고도화 · 관리자 모드 · 품질 검증 4장 추가) |
| 5 | GitHub 코드 | <https://github.com/jiwon9505/jeju-hanbakwi/tree/my-jeju> | `my-jeju` 브랜치 (웹 · 앱 · 서버 · DB · 문서 전체) |

| 웹 서비스 (Next.js) | 앱 웹 빌드 (Flutter) | 서버 API 문서 (FastAPI) |
|:---:|:---:|:---:|
| ![웹 QR](qr_web.png) | ![앱 QR](qr_app.png) | ![API QR](qr_api.png) |
| [kkoma-tamheomdae.vercel.app](https://kkoma-tamheomdae.vercel.app) | [kkoma-tamheomdae-app.vercel.app](https://kkoma-tamheomdae-app.vercel.app) | [jeju-hanbakwi-api-rho.vercel.app/docs](https://jeju-hanbakwi-api-rho.vercel.app/docs) |

## 참고 안내
- 영상은 GitHub에서 파일을 누른 뒤 **"View raw"** 로 내려받아 재생할 수 있습니다.
- 영상의 음성 해설은 테왁이 · 바당이 캐릭터와 같은 톤(`ko-KR-InJoonNeural +0Hz`, 순수 `1.20배` 리샘플링)의 무료 한국어 합성 음성으로 제작했고, 배경음악은 경쾌한 제주 바다 탐험 분위기의 **100% 창작 오리지널 우쿨렐레 · 마림바 BGM(116 BPM, CC0)**을 은은하게 깔았습니다(시연 대본: [docs/demo-script.md](../docs/demo-script.md)).
- **내일(2026-12-08) 배포 예정 항목까지 모두 반영**되어 있습니다: 해안 명소 26곳(대표 포구 4곳 추가) · 오늘의 바다 신호등 · 보호자 한눈 보기 · 나이대별 탐험 미션 156개 · 탐험 수첩 · 기기 저장 관찰 사진 · 플래너 보강 · 커서 페이징(`/explore`) · 관리자 모드(`/admin` + AI 비서) · 캐릭터 맞춤 자연 목소리 12개 · 앱 스토어 준비물 · 테스트 총 **582건**(`pytest 143` · `vitest 273` · `flutter test 166`).
- 현재 Vercel 무료 계정의 일일 배포 한도(100회)로 인해 12-07 최종본의 프로덕션 재배포는 2026-12-08 한도 해제 직후 진행 예정이며, 로컬 서버·Docker DB에서 전체 기능 검증을 완료했습니다([docs/CHECKLIST.md](../docs/CHECKLIST.md)).
