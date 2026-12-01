"""마을어장 생물 조사 CSV → 요약 json + DB 에 넣을 seed SQL 을 만듭니다.

준비: 공공데이터포털에서 두 파일을 받아 api/data/raw/ 에 둡니다. (원본은 git 에 올리지 않습니다)
  - 15110779 '제주특별자치도_마을어장 생태환경 해조류 데이터'  → api/data/raw/seaweed.csv
  - 15110776 '제주특별자치도_마을어장 생태환경 저서동물 데이터' → api/data/raw/benthos.csv
실행 (api 폴더에서):  python -m tools.build_sea_life
  - (선택) 물고기: python -m tools.fetch_fish 로 받은 api/data/raw/fish.csv 가 있으면 저서동물 줄에 대표 물고기를 붙입니다.
결과: supabase/sea_life_stats.json, supabase/seed_sea_life.sql
"""

import csv
import json
import sys
from pathlib import Path

API = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(API))

from sea_life import summarize, summarize_fish  # noqa: E402

RAW = API / "data" / "raw"
OUT = API.parent / "supabase"
COLUMNS = ["taxon", "region", "season", "samples", "species_count", "density", "biomass", "top_species", "catch_species", "years",
           "fish_species", "fish_count", "fish_days"]


def read(name: str) -> list[dict]:
    with open(RAW / name, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


TEXT_ARRAYS = {"top_species", "catch_species", "fish_species"}  # 빈 목록이어도 글자 목록(text[])으로 적어야 해서 칸 이름으로 정함


def sql_value(value, column: str = "") -> str:
    if value is None:
        return "null"
    if isinstance(value, list):
        inner = ",".join(f'"{v}"' if isinstance(v, str) else str(v) for v in value)
        kind = "text[]" if column in TEXT_ARRAYS else "int[]"
        return f"'{{{inner}}}'::{kind}"
    if isinstance(value, (int, float)):
        return repr(value)
    return "'" + str(value).replace("'", "''") + "'"


def main():
    benthos, skip_b = summarize(read("benthos.csv"), "benthos", "단위면적당 개체수", "단위면적당 생물량")
    seaweed, skip_s = summarize(read("seaweed.csv"), "seaweed", None, "단위면적당생물량")
    fish = summarize_fish(read("fish.csv")) if (RAW / "fish.csv").exists() else {}
    print("물고기(위판):", f"{len(fish)}칸" if fish else "fish.csv 없음 - 비워 둠")
    for it in benthos + seaweed:
        f = fish.get((it["region"], it["season"])) if it["taxon"] == "benthos" else None
        it.update(fish_species=f["fish_species"] if f else [], fish_count=f["fish_count"] if f else None,
                  fish_days=f["fish_days"] if f else None)
    items = benthos + seaweed
    print(f"요약 {len(items)}칸 (저서동물 {len(benthos)}, 해조류 {len(seaweed)})")
    print("빠진 줄 - 저서동물:", dict(skip_b), "/ 해조류:", dict(skip_s))

    (OUT / "sea_life_stats.json").write_text(json.dumps(items, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    rows = ",\n".join("  (" + ", ".join(sql_value(it[c], c) for c in COLUMNS) + ")" for it in items)
    update = ",\n  ".join(f"{c} = excluded.{c}" for c in COLUMNS[3:])
    (OUT / "seed_sea_life.sql").write_text(
        "-- seed_sea_life.sql — 마을어장 생물 조사 요약 (권역 × 계절)\n"
        "-- 004·005·006 마이그레이션 다음에 실행합니다. 다시 실행해도 덮어씁니다.\n"
        "-- 만든 곳: api/tools/build_sea_life.py (직접 고치지 말고 도구를 다시 실행하세요)\n"
        "-- 원본: 공공데이터포털 15110779(해조류) · 15110776(저서동물), 제주특별자치도 해양수산연구원, 이용허락 제한 없음\n"
        "--       물고기: 15059417 해양수산부 위판장별 어종별 위탁판매 집계 (제주 수협 6곳), 이용허락 제한 없음\n\n"
        "insert into public.sea_life_stats\n"
        f"  ({', '.join(COLUMNS)})\nvalues\n{rows}\n"
        f"on conflict (taxon, region, season) do update set\n  {update};\n",
        encoding="utf-8",
    )
    print("만든 파일:", OUT / "sea_life_stats.json", OUT / "seed_sea_life.sql")


if __name__ == "__main__":
    main()
