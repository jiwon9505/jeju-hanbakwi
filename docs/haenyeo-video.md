# 해녀 삼춘 인물 영상 — 만들기 안내 (AI 생성 영상)

낱말 카드 아래 '해녀 삼춘 영상 보기'를 실제 바다에서 찍은 것처럼 보이는 **인물 영상**으로 바꾸기 위한 준비물입니다.
이 저장소에는 영상을 만드는 도구가 없어서, 영상 AI 서비스(예: Veo · Sora · Runway)로 직접 만든 뒤 넣습니다.

## 지킬 것

- 화면에 **"AI 생성 영상(실제 촬영 아님)"** 표시를 꼭 붙입니다. 참고자료(트윈쉽스 R1)처럼 실사화 결과물임을 밝힙니다.
- 실제 해녀 한 사람을 닮게 만들지 않습니다(이름 · 얼굴 사진을 넣지 않기). 가상의 인물입니다.
- 해녀 일은 생업입니다. 영상은 존중하는 장면만, 해산물을 따서 자랑하거나 장난스럽게 그리지 않습니다.
- 제주어 대사는 **감수 전 초안**입니다. 뜻과 쓰임은 [제주어왓](https://www.jeju.go.kr/jejueo/index.htm)에서 확인하고, 가능하면 제주어 화자에게 들려 확인받습니다.
- 서비스 이용 약관(상업 이용 · 출처 표기)을 확인합니다. 이번 과제 결과물에만 씁니다.

## 만드는 방법

1. 영상마다 장면 3개(각 5초)를 아래 프롬프트로 만듭니다. 세로가 아닌 **가로 16:9**, 글자 · 자막 · 로고 없이.
2. 장면 3개를 이어 붙여 15초짜리 한 편으로 만듭니다(목소리는 넣지 않아도 됩니다. 자막으로 읽어요).
3. 파일 이름대로 `web/public/haenyeo-video/` 에 넣습니다: `bulteok.mp4` · `tewak.mp4` · `gujaengi.mp4` · `muljil.mp4`.
4. 자막은 같은 폴더의 `*.ko.vtt` 에 이미 있습니다(0–5초 · 5–10초 · 10–15초). 장면 길이가 다르면 시간만 고칩니다.
5. 넣었다고 알려 주면 화면 연결(재생기 · 자막 · 'AI 생성 영상' 표시)을 합니다.

## 모든 장면에 붙이는 공통 프롬프트

> Photorealistic documentary footage, shot on a handheld camera at a real volcanic black-rock coast of Jeju Island, Korea. Natural daylight, gentle ocean waves, realistic skin and water. [인물] wearing a black rubber wetsuit, a diving mask pushed up on her forehead, an orange round float (tewak) with a net bag (mangsari). Respectful, calm mood. No text, no subtitles, no logos, no watermark. 16:9, 5 seconds.

## 영상마다 다른 해녀(가상 인물)

나이 든 해녀만이 아니라 젊은 해녀도 나오게, 네 편 모두 **얼굴 · 나이 · 머리 모양이 다른 사람**으로 만듭니다.
공통 프롬프트의 `[인물]` 자리에 아래 문장을 넣고, 한 편 안의 장면 3개는 같은 문장(가능하면 첫 장면 얼굴을 참고 이미지로)을 써서 같은 사람으로 이어지게 합니다.

| 영상 | 해녀 | `[인물]` 에 넣을 문장 |
|---|---|---|
| 1 불턱 | 70대 할머니 해녀 | A fictional Korean haenyeo woman diver in her 70s, short gray permed hair, deep smile lines, sun-weathered gentle face |
| 2 테왁 | 20대 젊은 해녀 | A fictional young Korean haenyeo woman diver in her late 20s, long black hair tied in a low ponytail, bright cheerful face with a few freckles |
| 3 구쟁기 | 40대 해녀 | A fictional Korean haenyeo woman diver in her 40s, chin-length bob haircut, tanned skin, calm focused eyes |
| 4 물질 | 50대 선배 해녀 + 20대 초반 애기 해녀 | A fictional Korean haenyeo woman diver in her 50s with curly shoulder-length hair, leading a fictional trainee haenyeo in her early 20s with a short pixie cut and round face (two different women) |

## 영상 1 — 불턱 (bulteok.mp4)

| 장면 | 프롬프트(공통 뒤에 덧붙이기) | 자막(제주어 / 표준어) |
|---|---|---|
| 1 (0–5초) | The 70s haenyeo stands at the entrance of a low circular stone wall shelter (bulteok) by the sea, smiling and waving to the camera. | 혼저 옵서예. 이디가 불턱이우다. / 어서 오세요. 여기가 불턱이에요. |
| 2 (5–10초) | Inside the stone shelter she warms her hands over a small fire with other haenyeo, chatting, steam rising from wet suits. | 물질 허기 전이영 후제 이디서 불 쬐멍 몸 녹였주. / 물질 전과 후에 여기서 불 쬐며 몸을 녹였지요. |
| 3 (10–15초) | She gently gestures to stay outside the stone wall, kind expression, waves behind her. | 삼춘덜 쉬는 디난, 들어가지 맙서예. / 해녀들이 쉬는 곳이니 들어가지 마세요. |

## 영상 2 — 테왁 (tewak.mp4)

| 장면 | 프롬프트 | 자막 |
|---|---|---|
| 1 | Close-up: the young haenyeo in her late 20s lifts the orange tewak float and shows it to the camera on the shore. | 이거 보라, 테왁이여. / 이것 봐, 테왁이야. |
| 2 | In the water, she floats holding the tewak, catching her breath, calm sea. | 물 우이서 테왁 심엉 숨 골랑 쉬어. / 물 위에서 테왁을 잡고 숨을 고르며 쉬어. |
| 3 | She puts a turban shell into the net bag hanging under the tewak, then smiles. | 딴 건 망사리에 담앙 가주. / 딴 것은 망사리에 담아 가지. |

## 영상 3 — 구쟁기 (gujaengi.mp4)

| 장면 | 프롬프트 | 자막 |
|---|---|---|
| 1 | Underwater, clear blue water, the 40s haenyeo dives down holding her breath toward dark volcanic rocks. | 숨 꾹 참앙 바당 소곱에 들어가민 구쟁기가 이서. / 숨을 꾹 참고 바닷속에 들어가면 소라가 있어. |
| 2 | She surfaces and exhales with a soft whistling breath (sumbisori), holding the tewak. | 숨 막히민 올라왕 '호오이—' 숨비소리 내주. / 숨이 차면 올라와서 '호오이—' 숨비소리를 내지. |
| 3 | On the shore she holds a turban shell in her palm, looking at it, then at the camera. | 구쟁기는 마을 바당 거난, 눈으로만 봅서예. / 소라는 마을 바다의 것이니 눈으로만 보세요. |

## 영상 4 — 물질 (muljil.mp4)

| 장면 | 프롬프트 | 자막 |
|---|---|---|
| 1 | A group of haenyeo carrying orange tewak floats walk together over black rocks toward the sea. | 해녀덜은 테왁 들렁 같이 바당에 나가. / 해녀들은 테왁을 들고 함께 바다에 나가. |
| 2 | In the sea, the 50s haenyeo dives deeper while the young trainee in her early 20s stays in shallow water; they watch each other. | 숨 진 삼춘은 짚은 디, 애기 해녀는 얕은 디서 서로 봐 주멍 물질허주. / 숨이 긴 해녀는 깊은 곳, 처음 배우는 해녀는 얕은 곳에서 서로 살피며 물질해요. |
| 3 | The young trainee looks at the camera kindly and raises a hand as if asking for permission before filming. | 물질은 삼춘덜 일이난, 찍을 땐 먼저 물어봅서예. / 물질은 해녀들의 일이니, 찍을 때는 먼저 물어보세요. |
