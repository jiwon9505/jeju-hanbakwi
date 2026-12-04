# 글꼴

쓰임은 `docs/design.md` 의 '꼬마 탐험대' 글꼴 표, 이름은 `lib/theme.dart` 의 `KidFonts`.

| 파일 | 글꼴 | 저작권 · 출처 |
|---|---|---|
| Pretendard-Regular.otf · Pretendard-Bold.otf | Pretendard (바탕 · 없는 글자 · 일본어 · 중국어 화면) | Copyright (c) 2021 Kil Hyung-jin — SIL Open Font License 1.1 — https://github.com/orioncactus/pretendard |
| HakgyoansimDoldamL.ttf (300) · M.ttf (400 · 500) · B.ttf (700) | 학교안심 돌담체 (본문 M · 제목 B · 보조 L) | Copyright © KERIS(한국교육학술정보원) — 교육용 무료 공공 글꼴. 글꼴 파일 안에 라이선스 문구가 없어, 앱을 배포하기 전에 KERIS 배포 안내(이용 범위)를 확인하세요 |

돌담체 파일은 하나가 약 2.8 MB 라 세 개면 약 8.5 MB 입니다(전에 쓰던 Do Hyeon · Black Han Sans · Jua 약 4 MB 는 뺐습니다).

앱에 글꼴을 함께 넣는 이유: 웹으로 실행할 때 한글 글꼴이 늦게 내려오면
첫 화면의 칩·버튼 너비가 잘못 계산되어 글자가 잘립니다. 그래서 `main.dart` 가 화면을 그리기 전에 모두 불러 둡니다.
