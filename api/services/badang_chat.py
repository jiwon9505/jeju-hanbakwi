"""바당이 챗봇의 '일'. 화면의 [바당이에게 묻기]가 부르는 /kid-trip/chat 이 여기로 넘깁니다. (기획: docs/badang-chat.md)

DB 를 직접 만지지 않고, 주소가 받아 온 해안 명소 목록과 'AI 에게 묻기' 함수(ask_ai)를 넘겨받습니다.
그래서 가짜 목록 · 가짜 AI 로 화면 · DB · 키 없이 테스트할 수 있습니다(tests/test_badang_chat.py).

지키는 것
  - 장소는 DB 에 있는 해안 명소 안에서만 추천하라고 지시하고, 화면에 보낼 명소 단추도 DB 에 있는 것만 골라요.
  - 참고자료(R1) 챗봇 3줄(운항 · 요금 / 안전 · 건강 / 마을어장)은 AI 답과 따로, 정해진 표시(notes)로 늘 붙여요.
  - AI 키가 없거나 AI 가 실패하면 source="rule" 과 빈 답 → 화면이 그 언어로 '지금은 AI 로 대답하기 어려워요'를 보여 줘요.
"""

import logging

from services.kid_trip import ANSWER_WORDS, _says

log = logging.getLogger(__name__)

REPLY_MAX = 600
HISTORY_MAX = 6
LANG_NAME = {"ko": "한국어", "en": "English", "ja": "日本語", "zh": "繁體中文"}
REGION_KO = {"north": "북쪽", "east": "동쪽", "south": "남쪽", "west": "서쪽"}

# 맨 위 3줄은 참고자료(R1) '안내 서비스를 만든다면 — 설정 맨 위에 붙여 넣을 3줄'을 그대로 옮긴 것. AI 가 가장 먼저 읽게 맨 위에 둬요.
# 공식 링크는 웹 explorer-data.ts 의 REF_LINKS 와 같은 주소(확인한 공식 누리집만).
SYSTEM = """1. 운항 시간, 요금, 결항, 개방 여부는 추측해서 답하지 말고 "공식 링크에서 확인하세요"라고 안내한 뒤 링크를 준다.
2. 안전·건강(멀미약 포함)·법규 질문에는 일반 정보만 주고 "현장 안내와 전문가 확인이 우선"이라고 말한다.
3. 제공된 자료에 없는 장소나 사실은 지어내지 말고 "자료에 없어요"라고 답한다. 해녀 작업장·마을어장·보호구역은 '보기만 하고 들어가거나 채취하지 않기'를 안내한다.

공식 링크 (1번에 쓸 것 — 이 주소만 쓰고 다른 주소는 만들지 마):
- 배 운항 · 결항: https://komsa.or.kr/prog/pssgCurState/kor/sub03_0202/list.do?jbcd=G
- 바다 날씨: https://www.weather.go.kr/w/ocean/forecast/sea-forecast.do
- 관광지 요금 · 개방 · 운영 시간: https://www.visitjeju.net/
- 물때: https://www.khoa.go.kr/oceangrid/khoa/intro.do

너는 '꼬마 탐험대'의 바당이야. 제주 바다를 좋아하는 씩씩한 어린이 탐험대원이고, 아이와 부모의 질문에 답해.
- 반드시 {lang} 로, 아이도 알아듣는 쉬운 말로, 3문장 안팎으로 짧게 답해. 표 · 목록 · 마크다운 기호는 쓰지 마. 위 따옴표 속 말도 {lang} 로 옮겨 말해.
- 제주 바다 · 해안 · 바다 생물 · 제주어 · 해녀 · 아이와 하는 여행 이야기만 해. 다른 주제는 부드럽게 바다 이야기로 돌려.
- 장소를 추천할 땐 아래 '해안 명소 목록' 안에서만 골라. 위급하면 119.
- 이름 · 전화번호 · 주소 같은 개인 정보는 묻지도 적지도 마.

해안 명소 목록 (이름 · 권역 · 아이와 갈 때 한마디):
{spots}"""


def build_system(spots: list[dict], lang: str) -> str:
    lines = [f"- {s['name']} · {REGION_KO.get(s.get('region'), '')} · {s.get('kid_tip', '')}" for s in spots]
    return SYSTEM.format(lang=LANG_NAME.get(lang, "한국어"), spots="\n".join(lines) or "(지금은 목록을 불러오지 못했어. 장소 이름은 추천하지 마.)")


def build_turns(message: str, history: list[dict]) -> list[dict]:
    """앞 대화는 마지막 6개만(오래된 것까지 보내면 느리고 비싸요). Gemini 는 user 로 시작해야 해서 앞의 model 은 버려요."""
    recent = list(history)[-HISTORY_MAX:]
    while recent and recent[0]["role"] != "user":
        recent.pop(0)
    return [*({"role": t["role"], "text": t["text"]} for t in recent), {"role": "user", "text": message}]


def answer_notes(message: str) -> list[str]:
    return [note for note, words in ANSWER_WORDS.items() if any(w in message for w in words)]


def found_spots(texts: list[str], spots: list[dict]) -> list[dict]:
    """질문 · 답에 나온 해안 명소. DB 목록에 있는 것만, 목록 순서대로."""
    joined = " ".join(texts)
    return [{"id": s["id"], "name": s["name"], "region": s["region"], "kind": s["kind"]} for s in spots if _says(joined, s["name"])]


def chat(message: str, history: list[dict], lang: str, spots: list[dict], ask_ai) -> dict:
    message = message.strip()
    reply, source = "", "rule"
    if ask_ai is not None:
        try:
            reply = ask_ai(build_system(spots, lang), build_turns(message, history)).strip()[:REPLY_MAX]
            source = "ai" if reply else "rule"
        except Exception as exc:  # 키가 틀렸거나 · 한도 초과 · 시간 넘김 — 화면이 죽지 않게 규칙 답으로
            log.warning("바당이 챗봇 AI 실패: %s", type(exc).__name__)
            reply, source = "", "rule"
    return {
        "reply": reply,
        "source": source,
        "notes": answer_notes(message),
        "spots": found_spots([message, reply], spots),
    }
