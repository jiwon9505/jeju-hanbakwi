"""마을어장 생물 조사(공공데이터) → 권역(동서남북) × 계절 요약. 화면에 보여 줄 숫자를 여기서 만듭니다.

원본: 공공데이터포털 '제주특별자치도_마을어장 생태환경 해조류 데이터' (15110779),
      '제주특별자치도_마을어장 생태환경 저서동물 데이터' (15110776). 제주특별자치도 해양수산연구원 조사.
이 파일은 순수 함수만 둡니다(파일·DB 를 만지지 않음). 읽고 쓰는 일은 tools/build_sea_life.py 가 합니다.

요약 방법 (왜 이렇게 하는지)
- "조사 한 번" = 같은 해·차수·날짜·정점·라인·수심. 정점마다 조사 횟수가 달라서, 개체수·생물량은
  조사 한 번에 나온 값을 모두 더한 뒤 조사 횟수로 나눈 '평균'으로 비교합니다.
- 출현종 수는 그 권역·계절의 모든 조사에서 한 번이라도 나온 종의 수(누적)입니다. 조사가 많을수록 커지므로
  화면에 조사 횟수를 함께 적습니다.
- 계절은 측정 일자의 달로 정합니다(3~5 봄, 6~8 여름, 9~11 가을, 12~2 겨울).
  일자가 빈 줄은 같은 차수의 일자가 있는 줄에서 가장 많은 계절을 따릅니다(차수는 계절별 조사 순서).
- 계절 대표 생물(top_species)은 "그 권역·계절에서 자주 보이면서, 다른 곳보다 유난히 많이 보이는 종"을 고릅니다.
  늘 어디서나 나오는 종(감태·소라)만 네 계절 내내 반복되지 않도록, 한 권역 안에서는 계절끼리 같은 종을 쓰지 않습니다.
  잡아서 먹거나 파는 수산 생물(어종·해조류, CATCH_* 표)은 점수를 두 배로 쳐서 먼저 고릅니다.
- 물고기(fish_species)는 마을어장 조사에 없어서, 수협 위판 기록(공공데이터 15059417)으로 만듭니다.
  "그 바다의 수협에 그 계절 며칠이나 올라왔나"를 조사 횟수처럼 써서 같은 방식(pick_signature)으로 고릅니다.
"""

from collections import Counter, defaultdict

from constants import REGIONS, SEASONS, TAXA  # noqa: E402  (선택지는 constants.py 한 곳에서)

# 정점(마을) → 권역. 웹 지도의 해안 명소와 같은 기준입니다.
#   북: 제주시 동 지역·조천·추자  /  동: 구좌·우도·성산·표선  /  남: 서귀포 동 지역·남원·안덕(사계)  /  서: 애월·한림·한경·대정
# 자료에 좌표가 대부분 비어 있어서(일부는 틀림) 마을 이름으로 정합니다. 틀린 곳은 여기 한 줄만 고칩니다.
STATION_REGION = {
    # 북
    "도두": "north", "산지": "north", "탑동": "north", "조천": "north",
    "추자": "north", "추자(횡간)": "north", "추자(청도)": "north", "추자(망도)": "north",
    "추자(쇠미역섬)": "north", "추자(수령여)": "north", "묵리": "north",  # 묵리: 추자면 묵리
    # 동
    "동복": "east", "평대": "east", "한동": "east", "행원": "east",
    "우도": "east", "우도(비양)": "east", "우도(서광)": "east", "조일": "east",  # 조일: 우도면 조일리
    "신양": "east", "온평": "east", "신풍": "east", "표선": "east", "토산": "east",
    # 남
    "토평": "south", "남원": "south", "태흥": "south", "법환": "south", "강정": "south",
    "문섬": "south", "범섬": "south", "섶섬": "south", "외돌개": "south",
    "사계": "south", "사계(형제)": "south",
    # 서
    "곽지": "west", "귀덕": "west", "수원": "west", "옹포": "west", "협재": "west",
    "비양": "west",  # '우도(비양)'이 따로 있어 한림 비양도로 봅니다(추정)
    "판포": "west", "두모": "west", "용당": "west", "차귀": "west", "일과": "west", "상모": "west",
    # '용운'은 어느 마을인지 확인하지 못해 넣지 않았습니다 → 요약에서 빠집니다.
}


# 마을어장에서 잡거나 따는 수산 생물. 이름에 이 글자가 들어가면 수산 생물로 봅니다. 빠진 것은 여기 한 줄 더합니다.
# (원본 조사에는 물고기(어류)가 없어서, 해녀가 잡는 패류·극피동물·연체동물과 먹는 해조류가 '어종'입니다)
CATCH_BENTHOS = ("소라", "전복", "오분자기", "해삼", "보라성게", "말똥성게", "문어", "홍합", "군소")
CATCH_SEAWEED = ("감태", "미역", "톳", "우뭇가사리", "모자반", "청각", "꼬시래기", "도박", "파래", "가시리", "진두발")
# 제주를 대표하는 물고기 — 물고기를 고를 때 같은 배수로 먼저 고릅니다 (모슬포 겨울 방어, 여름 자리돔 등)
JEJU_FISH = ("옥돔", "갈치", "자리돔", "방어", "고등어", "다금바리", "벵에돔", "참돔")
PICKS = 4          # 계절마다 대표 생물 수
CATCH_BONUS = 2.0  # 수산 생물 점수 배수
MAX_LIFT = 5.0     # 드물게 한두 번 나온 종이 '유난히 많다'로 튀지 않게 상한
GROUP_PENALTY = 0.4  # '해면류'·'멍게과'처럼 종이 아니라 무리 이름이면 덜 상징적이라 점수를 낮춤


def is_catch(taxon: str, species: str) -> bool:
    words = {"benthos": CATCH_BENTHOS, "seaweed": CATCH_SEAWEED, "fish": JEJU_FISH}[taxon]
    return any(w in species for w in words)


def pick_signature(cells: dict[tuple[str, str], tuple[Counter, int]], taxon: str, picks: int = PICKS) -> dict[tuple[str, str], list[str]]:
    """(권역, 계절) → (종별 나온 조사 수, 조사 수) 에서 계절 대표 생물을 고릅니다. 한 권역 안에서 계절끼리 겹치지 않음.

    점수 = 이 칸에서 나온 비율 × (이 칸 비율 ÷ 전체 비율, 최대 MAX_LIFT) × (수산 생물이면 CATCH_BONUS, 무리 이름이면 GROUP_PENALTY)
    조사가 적은 계절(겨울)이 고를 종이 적으므로, 한 바퀴씩 돌 때 조사가 적은 계절부터 먼저 고릅니다.
    """
    total_samples = sum(n for _, n in cells.values()) or 1
    overall: Counter = Counter()
    for seen, _ in cells.values():
        overall.update(seen)

    ranked: dict[tuple[str, str], list[str]] = {}
    for key, (seen, n) in cells.items():
        need = 2 if n >= 10 else 1  # 조사가 넉넉하면 두 번 이상 나온 종만
        scored = []
        for sp, k in seen.items():
            if k < need:
                continue
            share = k / n
            lift = min(share / (overall[sp] / total_samples), MAX_LIFT)
            bonus = CATCH_BONUS if is_catch(taxon, sp) else 1.0
            if sp.endswith(("류", "과")) and not is_catch(taxon, sp):
                bonus *= GROUP_PENALTY
            scored.append((-(share * lift * bonus), sp))
        ranked[key] = [sp for _, sp in sorted(scored)]

    chosen: dict[tuple[str, str], list[str]] = {key: [] for key in cells}
    for region in {r for r, _ in cells}:
        keys = sorted((k for k in cells if k[0] == region), key=lambda k: (cells[k][1], SEASONS.index(k[1])))
        used: set[str] = set()
        for _ in range(picks):
            for key in keys:
                nxt = next((sp for sp in ranked[key] if sp not in used), None)
                if nxt:
                    chosen[key].append(nxt)
                    used.add(nxt)
    return chosen


def month_season(date: str) -> str | None:
    """'2019-04-12' → 'spring'. 일자가 비었거나 이상하면 None."""
    try:
        month = int(date[5:7])
    except (ValueError, TypeError):
        return None
    if not 1 <= month <= 12:
        return None
    return {12: "winter", 1: "winter", 2: "winter", 3: "spring", 4: "spring", 5: "spring",
            6: "summer", 7: "summer", 8: "summer"}.get(month, "autumn")


def round_seasons(rows: list[dict]) -> dict[str, str]:
    """차수('1'~'4') → 일자가 있는 줄에서 가장 많이 나온 계절."""
    count: dict[str, Counter] = defaultdict(Counter)
    for r in rows:
        season = month_season(r["측정 일자"])
        if season and r["측정 차수"]:
            count[r["측정 차수"]][season] += 1
    return {rnd: c.most_common(1)[0][0] for rnd, c in count.items()}


def _num(value: str) -> float | None:
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def summarize(rows: list[dict], taxon: str, density_col: str | None, biomass_col: str) -> tuple[list[dict], Counter]:
    """CSV 한 종류의 줄들 → 권역×계절 요약 목록, 그리고 빠진 줄의 이유별 개수."""
    by_round = round_seasons(rows)
    skipped: Counter = Counter()
    cells: dict[tuple[str, str], dict] = {}

    for r in rows:
        species = (r.get("종(국명)") or r.get("종(영명)") or "").strip()
        region = STATION_REGION.get(r["정점명"].strip())
        season = month_season(r["측정 일자"]) or by_round.get(r["측정 차수"])
        if not species:
            skipped["종 이름 없음"] += 1
            continue
        if not region:
            skipped[f"권역 모름({r['정점명']})"] += 1
            continue
        if not season:
            skipped["계절 모름(일자·차수 없음)"] += 1
            continue

        cell = cells.setdefault((region, season), {
            "samples": defaultdict(lambda: {"density": None, "biomass": None, "species": set()}),
            "years": set(),
        })
        key = (r["측정 연도"], r["측정 차수"], r["측정 일자"], r["정점명"], r["측정 라인"], r["수심"])
        sample = cell["samples"][key]
        sample["species"].add(species)
        cell["years"].add(int(r["측정 연도"]))
        for field, col in (("density", density_col), ("biomass", biomass_col)):
            value = _num(r[col]) if col else None
            if value is not None:
                sample[field] = (sample[field] or 0) + value

    seen_by_cell = {
        key: (Counter(sp for s in cell["samples"].values() for sp in s["species"]), len(cell["samples"]))
        for key, cell in cells.items()
    }
    signature = pick_signature(seen_by_cell, taxon)

    items = []
    for (region, season), cell in cells.items():
        samples = list(cell["samples"].values())
        seen_in = seen_by_cell[(region, season)][0]
        top = signature[(region, season)]
        items.append({
            "taxon": taxon,
            "region": region,
            "season": season,
            "samples": len(samples),
            "species_count": len(seen_in),
            "density": _mean([s["density"] for s in samples]) if density_col else None,
            "biomass": _mean([s["biomass"] for s in samples]),
            "top_species": top,                                    # 계절 대표 생물 (권역 안에서 계절끼리 안 겹침)
            "catch_species": [sp for sp in top if is_catch(taxon, sp)],  # 그중 수산 생물(어종)
            "years": sorted(cell["years"]),
        })
    items.sort(key=lambda x: (TAXA.index(taxon), REGIONS.index(x["region"]), SEASONS.index(x["season"])))
    return items, skipped


def _mean(values: list[float | None]) -> float | None:
    """값이 있는 조사만으로 평균. 하나도 없으면 None(화면에 '자료 없음')."""
    got = [v for v in values if v is not None]
    return round(sum(got) / len(got), 1) if got else None


# 수협 → 권역. tools/fetch_fish.py 의 COOPS 와 같습니다. (양식 수협 516 은 기른 물고기라 받지 않음)
COOP_REGION = {"370": "north", "371": "north", "369": "east", "368": "south", "372": "west", "373": "west"}
FISH_CODE_PREFIXES = ("61", "71")  # 수산물 표준코드에서 어류. 62 패류 · 63 갑각류 · 64 두족류 등은 뺌


def fish_name(name: str) -> str:
    """'갈치류' → '갈치'. 위판 이름의 '류'는 종이 아니라 묶음이라 화면에는 떼고 보여 줍니다."""
    name = name.strip()
    return name[:-1] if name.endswith("류") and len(name) > 2 else name


def summarize_fish(rows: list[dict], picks: int = PICKS) -> dict[tuple[str, str], dict]:
    """위판 줄들 → (권역, 계절) 마다 {위판한 날 수, 물고기 종 수, 대표 물고기}. 계절끼리 대표 물고기는 겹치지 않음."""
    days: dict[tuple[str, str], set] = defaultdict(set)
    seen: dict[tuple[str, str], dict[str, set]] = defaultdict(lambda: defaultdict(set))
    for r in rows:
        region = COOP_REGION.get(r["mxtrCode"])
        season = month_season(f"{r['csmtDe'][:4]}-{r['csmtDe'][4:6]}-01")
        if not region or not season:
            continue
        key = (region, season)
        days[key].add(r["csmtDe"])  # 그 바다 수협에 무엇이든 위판한 날
        name = fish_name(r["mprcStdCodeNm"])
        if r["mprcStdCode"].startswith(FISH_CODE_PREFIXES) and not name.startswith("기타"):
            seen[key][name].add(r["csmtDe"])

    cells = {key: (Counter({sp: len(d) for sp, d in seen[key].items()}), len(days[key])) for key in days}
    chosen = pick_signature(cells, "fish", picks)
    return {key: {"fish_days": n, "fish_count": len(c), "fish_species": chosen[key]} for key, (c, n) in cells.items()}
