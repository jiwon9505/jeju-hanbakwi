# 🌊 제주한바퀴: 꼬마탐험대 (Jeju Hanbakwi: Little Explorers)

> **어린이와 외국인 관광객이 제주의 해안 명소 26곳과 해녀 문화를 안전하고 생생하게 탐험하는 AI 기반 문화·관광 가이드 웹앱**

## 목차
1. [배포 주소 및 시연](#1-배포-주소-및-시연)
2. [주요 화면 미리보기](#2-주요-화면-미리보기)
3. [사용 기술 (Tech Stack)](#3-사용-기술-tech-stack)
4. [내가 직접 한 일 vs AI 활용 영역](#4-내가-직접-한-일-vs-ai-활용-영역)
5. [트러블슈팅 (막혔던 것과 해결한 방법)](#5-트러블슈팅-막혔던-것과-해결한-방법)
6. [포트폴리오 및 발표 자료](#6-포트폴리오-및-발표-자료)

---

## 1. 배포 주소 및 시연
* **라이브 서비스 (Live):** https://kkoma-tamheomdae.vercel.app/
* **시연 영상:** [`portfolio/kkoma_intro.mp4`](./portfolio/kkoma_intro.mp4)

휴대폰 카메라로 QR 코드를 비추면 바로 열립니다.

| 웹 서비스 (Next.js) | 앱 웹 빌드 (Flutter) | 서버 API 문서 (FastAPI) |
| :---: | :---: | :---: |
| ![웹 QR](./portfolio/qr_web.png) | ![앱 QR](./portfolio/qr_app.png) | ![API QR](./portfolio/qr_api.png) |
| [kkoma-tamheomdae.vercel.app](https://kkoma-tamheomdae.vercel.app) | [kkoma-tamheomdae-app.vercel.app](https://kkoma-tamheomdae-app.vercel.app) | [jeju-hanbakwi-api-rho.vercel.app/docs](https://jeju-hanbakwi-api-rho.vercel.app/docs) |

## 2. 주요 화면 미리보기
| 메인 및 바당이 챗봇 | 해안 명소 26선 & 156개 미션 | 해녀 삼춘 15초 AI 다큐 |
| :---: | :---: | :---: |
| ![메인 화면](./portfolio/screen_main.png) | ![명소 카드](./portfolio/screen_spots.png) | ![해녀 이야기](./portfolio/screen_haenyeo.png) |

## 3. 사용 기술 (Tech Stack)
* **Frontend:** Next.js, React, Tailwind CSS, Flutter Web
* **Backend & DB:** FastAPI, Supabase (PostgreSQL — `coast_spots` 26건, `missions` 156건)
* **Generative AI:**
  * 이미지 생성 AI (제주 항구·해안 명소 16:9 실사풍 카드 제작)
  * 비디오 생성 AI (해녀 문화 15초 다큐멘터리 클립 4종 제작)
  * 음성 합성 AI / TTS (제주어 내레이션 합성 및 `.ko.vtt` 자막 동기화)

## 4. 내가 직접 한 일 vs AI 활용 영역
* **내가 직접 기획·검증한 일**
  * 어린이·외국인 눈높이 탐험 콘셉트 설계 및 제주 전역 해안 거점 26곳(`C001`~`C026`)·미션 156개 데이터 구조화
  * 실제 제주어 어휘·어미(`-허주`, `-봅서예`, `-맙서예`) 고증 및 내레이션·자막 싱크 교정
  * AI 윤리 기준 수립: 실존 인물 초상권 배제(가상 캐릭터 적용), AI 생성 콘텐츠 명시, 해녀 현업 촬영·채취 금지 에티켓 반영
* **AI를 활용해 구현한 일**
  * 16:9 해안 명소·항구 카드 이미지(김녕항·위미항·도두항·사계항 등) 및 15초 해녀 다큐 클립(불턱·테왁·구쟁기·물질) 생성
  * 바당이 챗봇 대화 로직 및 프론트엔드/DB 마이그레이션 코드 작성

## 5. 트러블슈팅 (막혔던 것과 해결한 방법)
1. **Supabase 프로덕션 DB 스키마 불일치 및 테이블 누락**
   * *문제:* 프로덕션 환경에 `missions` 테이블과 `coast_spots`의 최신 컬럼(`caution`, `kid_tip` 등)이 미반영되어 42703 에러 발생.
   * *해결:* 선행 마이그레이션(`007`~`011`)을 순서대로 실행해 스키마를 동기화한 뒤, 26개 명소와 156개 미션 시드 데이터를 정상 적재.
2. **해녀 영상 내레이션·자막 싱크 및 제주어 표기 오류**
   * *문제:* 초기 TTS 음성이 영상 시작과 동시에 재생되어 몰입감이 떨어지고, 일부 어미와 맞춤법(예: `되지 맙서` → `대지 맙서예`)이 부자연스러움.
   * *해결:* 음성 시작 지점에 2초 지연을 주고 `.ko.vtt` 자막 타임코드를 재조정했으며, 현장감 있는 제주어 표현으로 전수 교정.
3. **발표 직전 Vercel 무료 배포 일일 한도(100회) 초과**
   * *문제:* 잦은 수정 배포로 기존 계정의 무료 한도에 도달해 최신 반영본 배포가 차단됨.
   * *해결:* 보조 Vercel 계정을 통해 새 프로덕션 URL(`https://kkoma-tamheomdae.vercel.app/`)로 즉시 재배포하고 시연 영상을 녹화해 발표 안정성을 확보.

## 6. 포트폴리오 및 발표 자료
* **포트폴리오 (PDF):** [`portfolio/kkoma_portfolio.pdf`](./portfolio/kkoma_portfolio.pdf)
* **발표용 PPT 슬라이드:** [`portfolio/kkoma_portfolio.pptx`](./portfolio/kkoma_portfolio.pptx)
* **최신 수정본 (2026-12-08):** 43장, 글꼴은 모두 학교안심 돌담체
  * 로컬 실측 숫자로 갱신 — 자동 테스트 601건(서버 149 · 웹 276 · 앱 176), API 주소 22개, 해안 명소 26곳 · 미션 156개, 일정 짜기 2.1초
  * 새 슬라이드 38 「실측 테스트 ② 로컬 서버 · 웹 · 앱」 — 측정 표와 화면 캡처 3장
  * PPT 는 돌담체가 깔린 컴퓨터에서 열어야 같은 모양으로 보입니다. PDF 는 글꼴이 들어 있어 어디서나 같습니다.
