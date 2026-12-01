import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchSeaLife } from "./api";
import { UI_TEXT } from "./explorer-i18n";
import { bubbleSize, cellFor, fishMeta, glanceMax, glanceValue, hasViewData, levelOf, maxOf, roundNumber, viewTaxon, VIEWS, yearRange, type SeaLifeStat } from "./sea-life";

function cell(over: Partial<SeaLifeStat>): SeaLifeStat {
  return {
    taxon: "benthos", region: "east", season: "spring", samples: 100, species_count: 200,
    density: 60, biomass: 600, top_species: ["소라"], catch_species: ["소라"], years: [2015, 2021],
    fish_species: ["옥돔"], fish_count: 40, fish_days: 80, ...over,
  };
}

const items = [
  cell({}),
  cell({ season: "winter", samples: 9, biomass: 200 }),
  cell({ taxon: "seaweed", density: null, biomass: 5000 }),
  cell({ region: "west", biomass: 1800 }),
];

describe("cellFor · maxOf", () => {
  it("분류 · 권역 · 계절이 맞는 칸을 찾고, 없으면 null", () => {
    expect(cellFor(items, "benthos", "east", "winter")?.samples).toBe(9);
    expect(cellFor(items, "seaweed", "north", "summer")).toBeNull();
  });

  it("최댓값은 같은 분류 안에서만 봐요 (해조류 5000 은 저서동물 기준에 섞이지 않음)", () => {
    expect(maxOf(items, "benthos", "biomass")).toBe(1800);
    expect(maxOf(items, "seaweed", "density")).toBe(0);
  });
});

describe("levelOf", () => {
  it("값을 1~5 칸으로 나눠요", () => {
    expect(levelOf(1800, 1800)).toBe(5);
    expect(levelOf(600, 1800)).toBe(2);
    expect(levelOf(1, 1800)).toBe(1); // 아주 작아도 0칸은 아님 (있다는 표시)
  });

  it("값이 없거나 기준이 0이면 0칸", () => {
    expect(levelOf(null, 1800)).toBe(0);
    expect(levelOf(100, 0)).toBe(0);
  });
});

describe("bubbleSize", () => {
  it("넓이가 값에 비례 — 4배 값은 지름이 2배쯤 (최소 크기 빼고)", () => {
    const quarter = bubbleSize(25, 100, 0, 40);
    const full = bubbleSize(100, 100, 0, 40);
    expect(full).toBe(40);
    expect(quarter).toBe(20);
  });

  it("값이 없으면 0, 최댓값을 넘어도 최대 크기", () => {
    expect(bubbleSize(null, 100)).toBe(0);
    expect(bubbleSize(500, 100)).toBe(46);
  });
});

describe("글자 만들기", () => {
  it("연도 범위", () => {
    expect(yearRange([2018, 2015, 2021])).toBe("2015–2021");
    expect(yearRange([2020])).toBe("2020");
    expect(yearRange([])).toBe("");
  });

  it("숫자는 반올림하고 자리 구분", () => {
    expect(roundNumber(1475.4, "ko-KR")).toBe("1,475");
  });

  it("네 언어 모두 바닷속 친구 문구가 있어요", () => {
    for (const t of Object.values(UI_TEXT)) {
      expect(t.sec4Title).toBeTruthy();
      expect(t.seaError).toBeTruthy();
      expect(t.seaNoData).toBeTruthy();
      expect(t.seaCatch).toBeTruthy();
      expect(t.seaCatchNote).toContain("🧺");
      expect(t.seaFish).toBeTruthy();
      expect(t.seaFishMeta).toContain("{days}");
      expect(t.seaFishMeta).toContain("{count}");
    }
  });
});

describe("fetchSeaLife", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("/sea-life 를 불러 items 만 돌려줘요", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ items, total: items.length })));
    vi.stubGlobal("fetch", fetchMock);
    expect(await fetchSeaLife()).toHaveLength(4);
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/sea-life$/);
  });
});

describe("fishMeta", () => {
  it("틀에 위판한 날 수와 종 수를 넣어요", () => {
    expect(fishMeta("수협 위판 {days}일 · {count}종", 80, 47)).toBe("수협 위판 80일 · 47종");
  });

  it("값이 없으면(해조류 줄 등) 빈 글자", () => {
    expect(fishMeta("{days} · {count}", null, null)).toBe("");
  });
});

describe("보기 셋: 수산 생물 · 물고기 · 해조류", () => {
  it("단추 순서와, 물고기는 저서동물 자료를 읽음", () => {
    expect(VIEWS).toEqual(["benthos", "fish", "seaweed"]);
    expect(viewTaxon("fish")).toBe("benthos");
    expect(viewTaxon("seaweed")).toBe("seaweed");
  });

  it("물고기는 위판 기록이 있어야 자료가 있는 칸", () => {
    expect(hasViewData(cell({}), "fish")).toBe(true);
    expect(hasViewData(cell({ fish_count: null, fish_species: [] }), "fish")).toBe(false);
    expect(hasViewData(cell({ fish_count: null, fish_species: [] }), "benthos")).toBe(true);
    expect(hasViewData(null, "benthos")).toBe(false);
  });

  it("동그라미 값: 물고기는 종 수, 나머지는 생물량 크기 + 출현종 숫자", () => {
    expect(glanceValue(cell({}), "fish")).toEqual({ size: 40, label: 40 });
    expect(glanceValue(cell({}), "benthos")).toEqual({ size: 600, label: 200 });
    expect(glanceValue(cell({ fish_count: null, fish_species: [] }), "fish")).toEqual({ size: null, label: null });
  });

  it("동그라미 기준은 보기마다 따로 (물고기는 저서동물 줄의 종 수 최댓값)", () => {
    const rows = [cell({}), cell({ region: "west", fish_count: 55 }), cell({ taxon: "seaweed", fish_count: null, fish_species: [] })];
    expect(glanceMax(rows, "fish")).toBe(55);
    expect(glanceMax(rows, "benthos")).toBe(600);
    expect(glanceMax(rows, "seaweed")).toBe(600);
  });
});
