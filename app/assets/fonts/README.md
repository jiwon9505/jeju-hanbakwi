# 글꼴

모두 SIL Open Font License 1.1 로 배포되는 글꼴입니다. 쓰임은 `docs/design.md` 의 '꼬마 탐험대' 글꼴 표, 이름은 `lib/theme.dart` 의 `KidFonts`.

| 파일 | 글꼴 | 저작권 · 출처 |
|---|---|---|
| Pretendard-Regular.otf · Pretendard-Bold.otf | Pretendard (바탕 · 없는 글자) | Copyright (c) 2021 Kil Hyung-jin — https://github.com/orioncactus/pretendard |
| DoHyeon-Regular.ttf | Do Hyeon (본문) | Copyright 2018 The Do Hyeon Project Authors — https://github.com/google/fonts/tree/main/ofl/dohyeon |
| BlackHanSans-Regular.ttf | Black Han Sans (큰 제목) | Copyright 2015 The Black Han Sans Project Authors — https://github.com/zesstype/Black-Han-Sans |
| Jua-Regular.ttf | Jua (캐릭터 대사) | Copyright 2018 The Jua Project Authors — https://github.com/google/fonts/tree/main/ofl/jua |

웹(`web/src/app/globals.css`)과 같은 글꼴입니다. 웹의 작은 머리말 글꼴 Gowun Batang 은 파일이 8 MB 라 앱에는 넣지 않았습니다.

앱에 글꼴을 함께 넣는 이유: 웹으로 실행할 때 한글 글꼴이 늦게 내려오면
첫 화면의 칩·버튼 너비가 잘못 계산되어 글자가 잘립니다. 그래서 `main.dart` 가 화면을 그리기 전에 모두 불러 둡니다.
