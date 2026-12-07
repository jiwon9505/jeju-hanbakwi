"""supabase/missions.json 으로 supabase/seed_missions.sql 을 다시 만듭니다.

실행 (api 폴더에서):  python -m tools.build_missions_seed
왜: 미션이 130개가 넘어 SQL 을 손으로 고치면 틀리기 쉬워서, json 하나만 고치고 SQL 은 이 도구로 만듭니다.
    json 의 source · basis(어느 자료의 어느 말에서 만들었는지)는 검사용이라 DB 에 넣지 않습니다.
    json 과 seed 가 어긋나면 tests/test_missions.py 가 잡습니다.
"""

import json
from pathlib import Path

from tools.build_coast_seed import sql_value

ROOT = Path(__file__).resolve().parents[2]
JSON = ROOT / "supabase" / "missions.json"
SEED = ROOT / "supabase" / "seed_missions.sql"

COLUMNS = ["id", "spot_id", "age", "type", "prompt", "hint", "answer", "near_water", "sort_order"]

HEADER = """-- seed_missions.sql — 꼬마 탐험대 명소별 · 나이대별 탐험 미션
-- 003(해안 명소) · seed_coast_spots · 009 다음에 실행합니다. 같은 id 는 덮어쓰므로 여러 번 실행해도 안전합니다.
-- 이 파일은 api/tools/build_missions_seed.py 가 만듭니다. 고칠 때는 supabase/missions.json 을 고치고 도구를 다시 돌리세요.
-- 미션 글은 해안 명소 overview · kid_tip · caution, 낱말 카드, 금어기 표에서만 만들었습니다(docs/api.md).
"""


def build(missions: list[dict]) -> str:
    rows = []
    for m in missions:
        row = {**m, "sort_order": int(m["id"].rsplit("-", 1)[1])}
        rows.append("  (" + ", ".join(sql_value(row.get(c)) for c in COLUMNS) + ")")
    updates = ",\n".join(f"  {c} = excluded.{c}" for c in COLUMNS if c != "id")
    return (
        HEADER
        + "\ninsert into public.missions\n  (" + ", ".join(COLUMNS) + ")\nvalues\n"
        + ",\n".join(rows)
        + "\non conflict (id) do update set\n"
        + updates + ",\n  updated_at = now();\n"
    )


def main():
    missions = json.loads(JSON.read_text(encoding="utf-8"))
    SEED.write_text(build(missions), encoding="utf-8")
    print(f"{SEED.name}: 미션 {len(missions)}개")


if __name__ == "__main__":
    main()
