"""supabase/coast_spots.json 으로 supabase/seed_coast_spots.sql 을 다시 만듭니다.

실행 (api 폴더에서):  python -m tools.build_coast_seed
왜: 칸이 늘어나(008) 22줄을 손으로 고치면 틀리기 쉬워서, json 하나만 고치고 SQL 은 이 도구로 만듭니다.
    json 과 seed 가 어긋나면 tests/test_coast_data.py 가 잡습니다.
"""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
JSON = ROOT / "supabase" / "coast_spots.json"
SEED = ROOT / "supabase" / "seed_coast_spots.sql"

COLUMNS = [
    "id", "name", "kind", "region", "area", "lat", "lng", "overview", "kid_tip",
    "image_url", "image_credit", "image_license", "image_source_url", "caution", "official_url",
    "address", "stay_minutes", "explore_points", "image_kind", "info_source", "info_checked_at",
    "hours", "fee", "closed_days", "info_status",
]

HEADER = """-- seed_coast_spots.sql — 꼬마 탐험대 해안 명소 26건
-- 003 · 007 · 008 마이그레이션 다음에 실행합니다. 같은 id 는 덮어쓰므로 여러 번 실행해도 안전합니다.
-- 이 파일은 api/tools/build_coast_seed.py 가 만듭니다. 고칠 때는 supabase/coast_spots.json 을 고치고 도구를 다시 돌리세요.
-- 원본: supabase/coast_spots.json (직접 만든 샘플. 좌표는 대략값, 사진은 모두 직접 그린 그림 web/public/coast/*.svg, CC0)
-- caution · official_url: 트윈쉽스 참고자료(R1) 3절의 주의 · 공식 링크. 같은 곳만 채우고 나머지는 null (007)
-- 정보 카드(008): 주소 · 운영시간 · 요금은 확인한 것만 넣고 나머지는 null + '검증 필요'.
--   stay_minutes 는 종류별 어림 추천, explore_points 는 overview 글에서 뽑은 것입니다(docs/api.md).
"""


def sql_value(value) -> str:
    """파이썬 값 → SQL 글자. 작은따옴표는 두 번 적어 SQL 이 깨지지 않게 합니다."""
    if value is None:
        return "null"
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, (int, float)):
        return repr(value)
    if isinstance(value, list):
        return "array[" + ", ".join(sql_value(v) for v in value) + "]::text[]" if value else "'{}'::text[]"
    return "'" + str(value).replace("'", "''") + "'"


def build(spots: list[dict]) -> str:
    rows = ",\n".join("  (" + ", ".join(sql_value(s.get(c)) for c in COLUMNS) + ")" for s in spots)
    updates = ",\n".join(f"  {c} = excluded.{c}" for c in COLUMNS if c != "id")
    return (
        HEADER
        + "\ninsert into public.coast_spots\n  (" + ", ".join(COLUMNS) + ")\nvalues\n"
        + rows
        + "\non conflict (id) do update set\n"
        + updates + ",\n  updated_at = now();\n"
    )


def main():
    spots = json.loads(JSON.read_text(encoding="utf-8"))
    SEED.write_text(build(spots), encoding="utf-8")
    print(f"{SEED.name}: {len(spots)}곳")


if __name__ == "__main__":
    main()
