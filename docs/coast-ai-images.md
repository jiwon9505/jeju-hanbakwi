# 해안 명소 AI 실사화 이미지 만들기 안내

해안 지도(핵심 구성 1)의 명소 26곳(C023~C026 은 새 포구 4곳, 권역마다 하나) 그림(`web/public/coast/C001.svg` …)을 AI 실사화 이미지로 바꾸려고 합니다.
이미지는 사람이 이미지 생성 도구(Gemini, ChatGPT 등)로 만들어 넣고, 화면 연결 · 액자 카드 · 출처 표기는 코드에서 합니다.

## 넣는 방법

1. 아래 표의 프롬프트를 **공통 문장**과 함께 이미지 도구에 넣습니다.
2. 가로 16:9 로 만들고, 가로 1600px 안팎의 JPG 로 저장합니다(한 장 500KB 이하가 좋아요).
3. 파일 이름은 `web/public/real/coast/C001.jpg` 처럼 **명소 번호 그대로** 둡니다.
4. `web/src/lib/explorer-data.ts` 의 `AI_COAST_PHOTOS` 에 `C001: "Google Gemini",` 처럼 번호와 쓴 도구 이름을 한 줄 더합니다. 도구 이름은 출처 줄에 그대로 나와요.
5. 다 넣지 못해도 괜찮아요. 표에 없는 번호는 지금 그림이 그대로 나옵니다.

화면에서는 원색 일러스트와 부딪치지 않게 흰 바탕 · 얇은 테두리의 액자 카드(`AiSpotPhoto.tsx`)로 감싸고,
'AI 생성 이미지' 표시 · '실제 풍경과 다를 수 있어요' · 출처(도구 이름)를 늘 붙입니다.

## 공통 문장 (모든 프롬프트 뒤에 붙이기)

> Photorealistic, calm natural daylight, soft muted colors, wide landscape view, 16:9.
> No people's faces, no text, no signs, no logos, no watermark. Peaceful and safe atmosphere for a children's learning site.

## 지켜야 할 것

- 실제 풍경과 다를 수 있는 **근사 이미지**입니다. 화면에 'AI 생성 이미지 · 실제와 다를 수 있음'을 늘 붙입니다.
- 위험해 보이는 장면(높은 파도에 들어간 사람, 절벽 끝 등)은 버리고 다시 만듭니다.
- 이 과제 결과물에만 씁니다.

## 명소별 프롬프트

| 번호 | 명소 | 권역 | 프롬프트 |
| --- | --- | --- | --- |
| C001 | 이호테우해수욕장 | 북 | Ihotewoo Beach in Jeju, gray-sand beach with a pair of white and red horse-shaped lighthouses on the breakwater |
| C002 | 용두암 | 북 | Yongduam Rock in Jeju, black volcanic rock shaped like a dragon's head rising from the sea near the shore |
| C003 | 함덕해수욕장 | 북 | Hamdeok Beach in Jeju, shallow turquoise water, white sand, a small green hill (Seoubong) beside the beach |
| C004 | 월정리해변 | 동 | Woljeongri Beach in Jeju, bright emerald water, white sand, black basalt rocks, wind turbines far on the coast |
| C005 | 우도 | 동 | Udo Island off Jeju, green fields and stone walls on a low island, clear blue sea, seen from the ferry side |
| C006 | 성산일출봉 | 동 | Seongsan Ilchulbong tuff cone in Jeju, crown-shaped green crater by the sea, morning light |
| C007 | 섭지코지 | 동 | Seopjikoji headland in Jeju, grassy cliff path, small white lighthouse, Seongsan Ilchulbong in the distance |
| C008 | 표선해수욕장 | 동 | Pyoseon Beach in Jeju, very wide flat white-sand beach with a shallow round lagoon at low tide |
| C009 | 용머리해안 | 남 | Yongmeori Coast in Jeju, layered sandstone cliffs with wave-carved patterns along a rocky shore, Sanbangsan behind |
| C010 | 중문색달해수욕장 | 남 | Jungmun Saekdal Beach in Jeju, golden sand beach between green cliffs, gentle waves |
| C011 | 대포 주상절리대 | 남 | Daepo Jusangjeolli in Jeju, tall hexagonal basalt columns meeting the sea, viewed from a wooden deck |
| C012 | 외돌개 | 남 | Oedolgae rock pillar in Jeju, lone volcanic sea stack with pine trees on the cliffs, calm sea |
| C013 | 정방폭포 | 남 | Jeongbang Waterfall in Jeju, waterfall falling directly into the sea from a rocky cliff, viewed from a safe distance |
| C014 | 쇠소깍 | 남 | Soesokkak in Jeju, clear green river estuary between basalt rocks and pine trees, small transparent kayaks far away |
| C015 | 한담해안산책로 | 서 | Handam Coastal Walk in Jeju, winding seaside path along black rocks and turquoise water |
| C016 | 곽지해수욕장 | 서 | Gwakji Beach in Jeju, white sand beach with clear water and a stone-walled freshwater pool by the shore |
| C017 | 협재해수욕장 | 서 | Hyeopjae Beach in Jeju, emerald shallow water, white sand, Biyangdo island on the horizon |
| C018 | 모슬포항 | 서 | Moseulpo Port in Jeju, small fishing boats moored in a calm harbor, Sanbangsan mountain behind |
| C019 | 송악산 둘레길 | 서 | Songaksan trail in Jeju, grassy coastal hill path along cliffs, Hyeongjeseom islets in the sea |
| C020 | 마라도 | 서 | Marado Island south of Jeju, flat grassy island with a small lighthouse, surrounded by deep blue sea |
| C021 | 도두봉 | 북 | Dodubong hill in Jeju, small green oreum by the sea with a view over the coast and village |
| C022 | 수월봉 | 서 | Suwolbong in Jeju, layered volcanic ash cliff along the coast, sunset-side western sea |
| C023 | 김녕항 | 동 | Gimnyeong Port in Jeju, small yacht harbor with white sailboats moored, emerald shallow sea, calm morning |
| C024 | 위미항 | 남 | Wimi Port in Jeju, small national fishing harbor in the south with fishing boats, soft sunset sky over the sea, Hallasan faintly in the distance |
| C025 | 도두항 | 북 | Dodu Port in Jeju, small harbor with a breakwater and calm sea, an airplane flying far in the sky |
| C026 | 사계항 | 서 | Sagye Port in Jeju, tiny harbor under Sanbangsan mountain, Hyeongjeseom islets across the calm sea |
