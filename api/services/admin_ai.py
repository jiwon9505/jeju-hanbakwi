"""관리자 AI 비서: 자연어 명령 → 검증된 변경 초안(추가 · 수정 · 숨김 / 다시 보이기).

안전 원칙:
  1) AI 는 DB 를 직접 고치지 않고 초안(actions)만 만듭니다. 실제 반영은 관리자가 미리보기를 확인하고 [적용]을 누를 때 일어납니다.
  2) 영구 삭제(delete)는 만들지 않습니다. 숨김/다시 보이기만 허용합니다.
  3) update · hide · unhide 는 실제 DB 에 존재하는 id 만 통과시킵니다(AI 가 지어낸 번호는 버림).
  4) 모든 payload 는 기존 Pydantic 스키마와 constants.py 선택지 · 제주 좌표 범위로 검증합니다.
"""

import json
import re
from typing import Callable

from pydantic import ValidationError

from constants import AREAS, CATEGORIES, KINDS, REGIONS, THEMES
from schemas import CoastSpotCreate, CoastSpotPatch, SpotCreate, SpotPatch

MAX_ACTIONS = 5
GEMINI_KEY_PATTERN = re.compile(r"^[A-Za-z0-9_.\-]{20,200}$")


def build_system_prompt(coast_spots: list[dict], spots: list[dict], target: str) -> str:
    coast_lines = "\n".join(
        f"- id={s['id']} | name={s['name']} | region={s['region']} | kind={s['kind']} | hidden={bool(s.get('hidden'))} | kid_tip={s.get('kid_tip', '')} | caution={s.get('caution') or ''}"
        for s in coast_spots[:40]
    )
    spot_lines = "\n".join(
        f"- id={s['id']} | title={s['title']} | area={s['area']} | category={s['category']} | hidden={bool(s.get('hidden'))} | one_liner={s.get('one_liner', '')}"
        for s in spots[:40]
    )
    return (
        "너는 제주 여행 앱 '꼬마 탐험대'의 관리자 AI 비서야.\n"
        "관리자의 자연어 요청을 읽고, 아래 DB 목록을 참고해서 최대 5개의 변경 초안을 JSON 으로만 돌려줘.\n"
        "규칙:\n"
        "1) 영구 삭제는 절대 하지 마. op 는 create, update, hide, unhide 네 가지만 써.\n"
        "2) update, hide, unhide 는 반드시 아래 목록에 실제로 있는 id 만 써. 없는 id 를 지어내지 마.\n"
        "3) create 일 때 spot_id 는 null 로 둬.\n"
        f"4) coast 선택지: region={REGIONS}, kind={KINDS}. spot 선택지: area={AREAS}, category={CATEGORIES}, theme_tags={THEMES}(최대 5개).\n"
        "5) 좌표(lat, lng)를 넣을 때는 제주 범위(lat 32.5~34.5, lng 125.5~127.5)만 써. 모르면 생략해.\n"
        "6) official_url 은 https:// 로 시작하는 확실한 주소만 쓰고 모르면 생략해.\n"
        f"7) 관리자가 고른 기본 대상(target)은 '{target}' 야('auto' 면 문맥에 맞게 coast 또는 spot 선택).\n"
        "응답 JSON 모양:\n"
        '{"summary":"한 줄 요약","actions":[{"target":"coast"|"spot","op":"create"|"update"|"hide"|"unhide","spot_id":"C001"|1|null,"label":"표시 이름","reason":"짧은 이유","payload":{...}}]}\n'
        "hide 일 때 payload 는 {\"hidden\": true}, unhide 일 때 {\"hidden\": false}.\n"
        f"\n[현재 해안 명소 coast_spots]\n{coast_lines or '(없음)'}\n"
        f"\n[현재 일반 관광지 spots]\n{spot_lines or '(없음)'}\n"
    )


def _strip_json_fences(raw: str) -> str:
    text = raw.strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*", "", text)
        text = re.sub(r"\s*```$", "", text)
    return text.strip()


def _validate_coast_payload(op: str, payload: dict) -> dict | None:
    try:
        if op == "create":
            model = CoastSpotCreate.model_validate(payload)
            if model.region not in REGIONS or model.kind not in KINDS:
                return None
            return model.model_dump(exclude_none=True)
        model = CoastSpotPatch.model_validate(payload)
        changes = model.model_dump(exclude_unset=True)
        if not changes or any(v is None for v in changes.values()):
            return None
        if "region" in changes and changes["region"] not in REGIONS:
            return None
        if "kind" in changes and changes["kind"] not in KINDS:
            return None
        return changes
    except ValidationError:
        return None


def _validate_spot_payload(op: str, payload: dict) -> dict | None:
    try:
        if op == "create":
            model = SpotCreate.model_validate(payload)
            if model.category not in CATEGORIES or model.area not in AREAS:
                return None
            if any(t not in THEMES for t in model.theme_tags):
                return None
            return model.model_dump(exclude_none=True)
        model = SpotPatch.model_validate(payload)
        changes = model.model_dump(exclude_unset=True)
        if not changes or any(v is None for v in changes.values()):
            return None
        if "category" in changes and changes["category"] not in CATEGORIES:
            return None
        if "area" in changes and changes["area"] not in AREAS:
            return None
        if "theme_tags" in changes and any(t not in THEMES for t in changes["theme_tags"]):
            return None
        return changes
    except ValidationError:
        return None


def sanitize_actions(raw_actions: list, coast_spots: list[dict], spots: list[dict]) -> list[dict]:
    """AI 가 제안한 목록에서 DB 존재 여부 · 스키마 · 선택지 · 좌표를 통과한 안전한 초안만 남깁니다."""
    coast_by_id = {str(s["id"]): s for s in coast_spots}
    spot_by_id = {int(s["id"]): s for s in spots}
    cleaned: list[dict] = []

    for item in raw_actions:
        if len(cleaned) >= MAX_ACTIONS or not isinstance(item, dict):
            continue
        target = item.get("target")
        op = item.get("op")
        if target not in ("coast", "spot") or op not in ("create", "update", "hide", "unhide"):
            continue
        raw_payload = item.get("payload") if isinstance(item.get("payload"), dict) else {}
        reason = str(item.get("reason") or "").strip()[:200]

        if op in ("hide", "unhide"):
            payload = {"hidden": op == "hide"}
            if target == "coast":
                sid = str(item.get("spot_id") or "")
                if sid not in coast_by_id:
                    continue
                label = f"{coast_by_id[sid]['name']} ({sid})"
                cleaned.append({"target": "coast", "op": op, "spot_id": sid, "label": label, "reason": reason, "payload": payload})
            else:
                try:
                    sid = int(item.get("spot_id"))
                except (TypeError, ValueError):
                    continue
                if sid not in spot_by_id:
                    continue
                label = f"{spot_by_id[sid]['title']} (#{sid})"
                cleaned.append({"target": "spot", "op": op, "spot_id": sid, "label": label, "reason": reason, "payload": payload})
            continue

        if op == "create":
            payload = _validate_coast_payload("create", raw_payload) if target == "coast" else _validate_spot_payload("create", raw_payload)
            if not payload:
                continue
            title = payload.get("name") if target == "coast" else payload.get("title")
            suffix = "새 해안 명소" if target == "coast" else "새 일반 관광지"
            cleaned.append({"target": target, "op": "create", "spot_id": None, "label": f"{title} ({suffix})", "reason": reason, "payload": payload})
            continue

        # op == "update"
        if target == "coast":
            sid = str(item.get("spot_id") or "")
            if sid not in coast_by_id:
                continue
            payload = _validate_coast_payload("update", raw_payload)
            if not payload:
                continue
            label = f"{coast_by_id[sid]['name']} ({sid})"
            cleaned.append({"target": "coast", "op": "update", "spot_id": sid, "label": label, "reason": reason, "payload": payload})
        else:
            try:
                sid = int(item.get("spot_id"))
            except (TypeError, ValueError):
                continue
            if sid not in spot_by_id:
                continue
            payload = _validate_spot_payload("update", raw_payload)
            if not payload:
                continue
            label = f"{spot_by_id[sid]['title']} (#{sid})"
            cleaned.append({"target": "spot", "op": "update", "spot_id": sid, "label": label, "reason": reason, "payload": payload})

    return cleaned


def _detect_region(text: str) -> str:
    for word, code in (("동쪽", "east"), ("동부", "east"), ("서쪽", "west"), ("서부", "west"), ("남쪽", "south"), ("서귀포", "south"), ("북쪽", "north"), ("제주시", "north")):
        if word in text:
            return code
    return "east"


def _detect_kind(text: str) -> str:
    for word, code in (("해변", "beach"), ("해수욕장", "beach"), ("포구", "port"), ("항", "port"), ("섬", "island")):
        if word in text:
            return code
    return "sight"


def _detect_area(text: str) -> str:
    for area in AREAS:
        if area in text:
            return area
    if "동쪽" in text:
        return "동부"
    if "서쪽" in text:
        return "서부"
    return "제주시"


def rule_plan(instruction: str, target: str, coast_spots: list[dict], spots: list[dict], reason_prefix: str) -> dict:
    """Gemini 키가 없거나 호출이 실패했을 때 동작하는 안전한 규칙 초안."""
    text = instruction.strip()
    actions: list[dict] = []

    is_unhide = any(k in text for k in ("다시 보이기", "숨김 해제", "보이게", "복구"))
    is_hide = (not is_unhide) and any(k in text for k in ("숨김", "숨겨", "감춰", "비공개"))
    is_create = any(k in text for k in ("추가", "등록", "새로"))

    if is_hide or is_unhide:
        op = "unhide" if is_unhide else "hide"
        payload = {"hidden": op == "hide"}
        if target in ("coast", "auto"):
            for s in coast_spots:
                if s["name"] in text:
                    actions.append({
                        "target": "coast",
                        "op": op,
                        "spot_id": s["id"],
                        "label": f"{s['name']} ({s['id']})",
                        "reason": "요청 글에서 확인된 해안 명소의 표시 상태를 바꿉니다.",
                        "payload": payload,
                    })
        if target in ("spot", "auto"):
            for s in spots:
                if s["title"] in text:
                    actions.append({
                        "target": "spot",
                        "op": op,
                        "spot_id": s["id"],
                        "label": f"{s['title']} (#{s['id']})",
                        "reason": "요청 글에서 확인된 일반 관광지의 표시 상태를 바꿉니다.",
                        "payload": payload,
                    })
        if actions:
            return {
                "source": "rule",
                "summary": f"{reason_prefix} 규칙으로 {len(actions[:MAX_ACTIONS])}건의 상태 변경 초안을 만들었어요.",
                "actions": actions[:MAX_ACTIONS],
            }

    if is_create:
        # 따옴표 안의 이름 또는 첫 단어를 새 이름으로 추출
        quoted = re.search(r"['\"「『]([^'\"」』]{1,40})['\"」』]", text)
        first_token = re.split(r"[\s,]+", text)[0] if text else ""
        candidate = (quoted.group(1) if quoted else first_token).strip()
        if candidate and candidate not in ("새", "새로", "추가", "등록", "해안", "관광지", "여행지"):
            use_spot = target == "spot" or (target == "auto" and any(k in text for k in ("관광지", "박물관", "식당", "카페")))
            if use_spot:
                payload = {
                    "title": candidate[:60],
                    "category": "문화시설" if "박물관" in text else "음식점" if "식당" in text else "관광지",
                    "area": _detect_area(text),
                    "one_liner": text[:100],
                    "indoor": "실내" in text,
                    "theme_tags": [t for t in THEMES if t in text][:5],
                }
                actions = sanitize_actions([{"target": "spot", "op": "create", "spot_id": None, "reason": "규칙으로 새 관광지 초안을 만들었어요. 저장 전 세부 칸을 확인해 주세요.", "payload": payload}], coast_spots, spots)
            else:
                payload = {
                    "name": candidate[:60],
                    "region": _detect_region(text),
                    "kind": _detect_kind(text),
                    "overview": text[:200],
                    "kid_tip": "아이와 함께 안전하게 둘러봐요.",
                }
                actions = sanitize_actions([{"target": "coast", "op": "create", "spot_id": None, "reason": "규칙으로 새 해안 명소 초안을 만들었어요. 저장 전 세부 칸을 확인해 주세요.", "payload": payload}], coast_spots, spots)
            if actions:
                return {
                    "source": "rule",
                    "summary": f"{reason_prefix} 규칙으로 '{candidate}' 추가 초안을 만들었어요.",
                    "actions": actions,
                }

    return {
        "source": "rule",
        "summary": f"{reason_prefix} Gemini API 키를 넣으면 자연어로 문구 정리 · 일괄 추가 초안을 만들 수 있어요.",
        "actions": [],
    }


def plan_admin_actions(
    instruction: str,
    target: str,
    coast_spots: list[dict],
    spots: list[dict],
    ask_ai: Callable[[str, str], str] | None,
) -> dict:
    """관리자 자연어 명령을 받아 초안 응답(source · summary · actions)을 돌려줍니다."""
    if ask_ai is None:
        return rule_plan(instruction, target, coast_spots, spots, "Gemini 키가 설정되지 않아")

    system = build_system_prompt(coast_spots, spots, target)
    try:
        raw = ask_ai(system, instruction)
        parsed = json.loads(_strip_json_fences(raw))
        if not isinstance(parsed, dict):
            raise ValueError("JSON 객체가 아님")
        raw_actions = parsed.get("actions") if isinstance(parsed.get("actions"), list) else []
        actions = sanitize_actions(raw_actions, coast_spots, spots)
        summary = str(parsed.get("summary") or "").strip()[:300]
        if not summary:
            summary = f"AI가 {len(actions)}건의 변경 초안을 만들었어요." if actions else "적용할 변경 사항을 찾지 못했어요. 대상을 조금 더 구체적으로 적어 주세요."
        return {"source": "ai", "summary": summary, "actions": actions}
    except Exception:
        return rule_plan(instruction, target, coast_spots, spots, "AI 응답을 받지 못해")
