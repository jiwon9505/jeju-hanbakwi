"""바당이 챗봇의 '일'. 화면의 [바당이에게 묻기]가 부르는 /kid-trip/chat 이 여기로 넘깁니다. (기획: docs/badang-chat.md)

DB 를 직접 만지지 않고, 주소가 받아 온 해안 명소 목록과 'AI 에게 묻기' 함수(ask_ai)를 넘겨받습니다.
그래서 가짜 목록 · 가짜 AI 로 화면 · DB · 키 없이 테스트할 수 있습니다(tests/test_badang_chat.py).

지키는 것
  - 장소는 DB 에 있는 해안 명소 안에서만 추천하라고 지시하고, 화면에 보낼 명소 단추도 DB 에 있는 것만 골라요.
  - 참고자료(R1) 챗봇 3줄(운항 · 요금 / 안전 · 건강 / 마을어장)은 AI 답과 따로, 정해진 표시(notes)로 늘 붙여요.
  - AI 키가 없거나 AI 가 실패하면 source="rule" 과 규칙으로 쓴 안내 문장(RULE_TEXT)을 돌려줘요. 빈 답은 주지 않아요.
"""

import logging
import re

import httpx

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
- 장소를 추천할 땐 아래 '해안 명소 목록' 안에서만 골라. 위급하면 119.{name_rule}
- 이름 · 전화번호 · 주소 같은 개인 정보는 묻지도 적지도 마.

해안 명소 목록 (이름 · 권역 · 아이와 갈 때 한마디):
{spots}

마지막으로 꼭 지켜: 질문이 어떤 말이든 답 전체를 {lang} 로만 써."""


# AI 없이 답할 때 쓰는 문장. 질문에서 찾은 R1 표시(notes) · 명소 순서대로 이어 붙여요.
# 추측하지 않는 말만 써요: 배 시간 · 요금은 공식 누리집으로, 안전은 현장 안내로.
RULE_TEXT = {
    "ko": {
        "ask_official": "배 시간 · 요금 · 결항 · 문 여는 때는 자주 바뀌어서 바당이가 짐작하지 않을게. 아래 공식 링크에서 꼭 확인해 줘!",
        "safety_first": "안전 · 건강 · 법규는 일반 안내만 할 수 있어. 현장 안내와 전문가 말을 먼저 따라 줘. 위급하면 119!",
        "look_only": "해녀 작업장 · 마을어장 · 보호구역은 눈으로만 보고, 들어가거나 바다 생물을 가져오지 않아요.",
        "spots": "{names}은(는) 꼬마 탐험대 자료에 있는 곳이야. 아래 단추로 살펴봐!",
        "none": "지금은 바당이가 AI 로 자세히 대답하기 어려워. 그 내용은 자료에 없어요. 해안 지도나 일정 짜기에서 찾아봐!",
    },
    "en": {
        "ask_official": "Boat times, prices, cancellations and opening hours change often, so Badang won't guess. Please check the official links below!",
        "safety_first": "For safety, health and rules I can only give general tips. Follow the on-site guides and experts first. In an emergency, call 119!",
        "look_only": "Haenyeo work areas, village fishing grounds and protected areas are for looking only. Don't go in or take sea creatures.",
        "spots": "{names} is in the Little Explorers data. Take a look with the buttons below!",
        "none": "Badang can't give a detailed AI answer right now, and that isn't in our data. Try the coast map or the trip planner!",
    },
    "ja": {
        "ask_official": "船の時間・料金・欠航・開いている時間はよく変わるので、バダンは推測しないよ。下の公式リンクで必ず確かめてね！",
        "safety_first": "安全・健康・ルールは一般的な案内しかできないよ。現地の案内と専門家の話を先に守ってね。緊急のときは119！",
        "look_only": "海女の作業場・村の漁場・保護区は見るだけにして、入ったり海の生き物を持ち帰ったりしないでね。",
        "spots": "{names}はちびっこ探検隊の資料にある場所だよ。下のボタンで見てみてね！",
        "none": "今はバダンがAIでくわしく答えられないよ。その内容は資料にないんだ。海岸マップや旅程づくりで探してみてね！",
    },
    "zh": {
        "ask_official": "船班時間、票價、停航和開放時間常常改變，所以巴當不會用猜的。請到下面的官方連結確認喔！",
        "safety_first": "安全、健康和法規我只能提供一般資訊。請先聽從現場指示和專家的話。緊急時請撥119！",
        "look_only": "海女作業場、漁村漁場和保護區只能用眼睛看，不要進去，也不要帶走海洋生物喔。",
        "spots": "{names}是小小探險隊資料裡的地方。用下面的按鈕看看吧！",
        "none": "巴當現在沒辦法用AI詳細回答，這個內容資料裡沒有。去海岸地圖或行程規劃找找看吧！",
    },
}


def rule_reply(notes: list[str], spots: list[dict], lang: str) -> str:
    """AI 없이 쓰는 안내 문장. 표시도 명소도 없으면 '자료에 없어요' 안내."""
    text = RULE_TEXT.get(lang, RULE_TEXT["ko"])
    lines = [text[n] for n in notes if n in text]
    if spots:
        lines.append(text["spots"].format(names=", ".join(s["name"] for s in spots)))
    return " ".join(lines or [text["none"]])[:REPLY_MAX]


# 다른 언어로 답할 때: 목록의 한국어 설명이 답에 섞이지 않게, 그리고 장소 이름 옆에 한국어 이름을 남겨
# 서버가 답에서 DB 명소를 찾아 단추로 만들 수 있게 해요(found_spots 는 한국어 이름으로 찾아요).
NAME_RULE = "\n- 목록의 한국어 설명은 {lang} 로 옮겨 말하고, 한국어 문장을 섞지 마. 장소 이름을 말할 땐 {lang} 이름 뒤 괄호에 목록의 한국어 이름을 그대로 붙여. 예: Hamdeok Beach (함덕해수욕장)"


def build_system(spots: list[dict], lang: str) -> str:
    lines = [f"- {s['name']} · {REGION_KO.get(s.get('region'), '')} · {s.get('kid_tip', '')}" for s in spots]
    name = LANG_NAME.get(lang, "한국어")
    name_rule = NAME_RULE.format(lang=name) if name != "한국어" else ""
    return SYSTEM.format(lang=name, name_rule=name_rule, spots="\n".join(lines) or "(지금은 목록을 불러오지 못했어. 장소 이름은 추천하지 마.)")


def build_turns(message: str, history: list[dict]) -> list[dict]:
    """앞 대화는 마지막 6개만(오래된 것까지 보내면 느리고 비싸요). Gemini 는 user 로 시작해야 해서 앞의 model 은 버려요."""
    recent = list(history)[-HISTORY_MAX:]
    while recent and recent[0]["role"] != "user":
        recent.pop(0)
    return [*({"role": t["role"], "text": t["text"]} for t in recent), {"role": "user", "text": message}]


def wrong_language(reply: str, lang: str) -> bool:
    """고른 언어가 아닌 답인가. 지시문이 한국어라 AI 가 가끔 한국어로 답해요(실측: ja 질문에 한국어 답).
    괄호 속 한국어 명소 이름은 허용해요."""
    hangul = sum("가" <= ch <= "힣" for ch in re.sub(r"\([^)]*\)", "", reply))
    letters = sum(ch.isalpha() for ch in reply) or 1
    if lang == "ko":
        return hangul == 0
    return hangul / letters > 0.1


def answer_notes(message: str) -> list[str]:
    return [note for note, words in ANSWER_WORDS.items() if any(w in message for w in words)]


def found_spots(texts: list[str], spots: list[dict]) -> list[dict]:
    """질문 · 답에 나온 해안 명소. DB 목록에 있는 것만, 목록 순서대로."""
    joined = " ".join(texts)
    return [{"id": s["id"], "name": s["name"], "region": s["region"], "kind": s["kind"]} for s in spots if _says(joined, s["name"])]


def chat(message: str, history: list[dict], lang: str, spots: list[dict], ask_ai) -> dict:
    message = message.strip()
    reply = ""
    if ask_ai is None:
        log.info("바당이 챗봇: GEMINI_API_KEY 가 없어 규칙 답")
    else:
        try:
            reply = ask_ai(build_system(spots, lang), build_turns(message, history)).strip()[:REPLY_MAX]
        except Exception as exc:  # 키가 틀렸거나 · 모델 없음 · 한도 초과 · 시간 넘김 — 화면이 죽지 않게 규칙 답으로
            # 왜 실패했는지 서버 로그로 알 수 있게 상태 번호까지 남겨요(키 값은 남기지 않아요).
            code = exc.response.status_code if isinstance(exc, httpx.HTTPStatusError) else ""
            log.warning("바당이 챗봇 AI 실패: %s %s", type(exc).__name__, code)
            reply = ""
    if reply and wrong_language(reply, lang):
        log.warning("바당이 챗봇 AI 답이 %s 가 아니라 규칙 답으로 바꿈", lang)
        reply = ""
    notes = answer_notes(message)
    if reply:
        return {"reply": reply, "source": "ai", "notes": notes, "spots": found_spots([message, reply], spots)}
    found = found_spots([message], spots)
    return {"reply": rule_reply(notes, found, lang), "source": "rule", "notes": notes, "spots": found}
