"""제주 수협 위판장에 올라온 물고기 기록을 오픈API 로 받아 CSV 로 저장합니다.

자료: 공공데이터포털 15059417 '해양수산부_위판장별 어종별 위탁판매 집계' (이용허락 제한 없음)
준비: data.go.kr 에서 활용신청한 인증키를 api/.env 의 FISH_API_KEY 에 넣습니다.
실행 (api 폴더에서):  python -m tools.fetch_fish            # 기본: 최근 12달
                      python -m tools.fetch_fish 20251201 20261130
결과: api/data/raw/fish.csv  (원본이라 git 에 올리지 않음) → 그다음 python -m tools.build_sea_life

왜 위판 기록인가: 마을어장 생물 조사(저서동물·해조류)에는 물고기가 없어서,
'그 바다에서 잡혀 수협에 들어온 물고기'를 권역의 물고기로 봅니다. 양식 수협(516)은 기른 물고기라 뺍니다.
"""

import csv
import sys
import time
from datetime import date, timedelta
from pathlib import Path

import httpx
from dotenv import dotenv_values

API = Path(__file__).resolve().parents[1]
URL = "https://apis.data.go.kr/1192000/select0050List/getselect0050List"
PAGE = 100  # 이 API 는 한 번에 100줄까지만 돌려줌
# 제주 수협 → 권역 (sea_life.py 의 정점 권역과 같은 기준: 대정(모슬포)은 서쪽, 추자는 북쪽)
COOPS = {"370": "north", "371": "north", "369": "east", "368": "south", "372": "west", "373": "west"}
FIELDS = ["csmtDe", "mxtrCode", "mxtrNm", "mprcStdCode", "mprcStdCodeNm", "kdfshSttusNm"]


def last_twelve_months(today: date) -> tuple[str, str]:
    """오늘 기준 지난달까지 꽉 찬 12달. 2026-12-01 → ('20251201', '20261130')"""
    end = today.replace(day=1) - timedelta(days=1)
    start_month = end.month % 12 + 1
    start = date(end.year if start_month == 1 else end.year - 1, start_month, 1)
    return start.strftime("%Y%m%d"), end.strftime("%Y%m%d")


def fetch(key: str, coop: str, start: str, end: str) -> list[dict]:
    rows, page = [], 1
    while True:
        res = httpx.get(URL, params={"serviceKey": key, "type": "json", "numOfRows": PAGE, "pageNo": page,
                                     "mxtrCode": coop, "fromDt": start, "toDt": end}, timeout=60)
        body = res.json()["responseJson"]
        items = (body.get("body") or {}).get("item") or []
        rows += items if isinstance(items, list) else [items]
        if page * PAGE >= int(body["header"]["totalCount"]):
            return rows
        page += 1
        time.sleep(0.1)  # 초당 호출 제한에 걸리지 않게


def main():
    key = (dotenv_values(API / ".env").get("FISH_API_KEY") or "").strip()
    if not key:
        sys.exit("api/.env 에 FISH_API_KEY 가 없습니다.")
    if len(sys.argv) == 3:
        start, end = sys.argv[1], sys.argv[2]
    else:
        start, end = last_twelve_months(date.today())

    out = API / "data" / "raw" / "fish.csv"
    out.parent.mkdir(parents=True, exist_ok=True)
    total = 0
    with open(out, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=FIELDS, extrasaction="ignore")
        w.writeheader()
        for coop in COOPS:
            rows = fetch(key, coop, start, end)
            w.writerows(rows)
            total += len(rows)
            print(f"수협 {coop}: {len(rows)}줄")
    print(f"{start}~{end} 모두 {total}줄 → {out}")


if __name__ == "__main__":
    main()
