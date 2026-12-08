import { describe, expect, it } from "vitest";
import {
  badgesByRegion,
  crewLevel,
  EMPTY_PROGRESS,
  isEmptyProgress,
  nextRegion,
  NOTEBOOK_TEXT,
  placeBadges,
  readProgress,
  regionBadges,
  REGION_CREW,
  saveProgress,
  seeFriend,
  seeWord,
  spotProgress,
  stampMission,
  missionsToExplorer,
  CREW_DONE_LINE,
  unlockedLines,
  type Progress,
  type Stamp,
} from "./progress";

function memoryStore(init: Record<string, string> = {}) {
  const data = { ...init };
  return { getItem: (k: string) => data[k] ?? null, setItem: (k: string, v: string) => void (data[k] = v), data };
}

const broken = {
  getItem: () => {
    throw new Error("막힘");
  },
  setItem: () => {
    throw new Error("막힘");
  },
};

const WOL: Stamp = { spot: "C001", region: "east", name: "월정리해변" };
const HYEOP: Stamp = { spot: "C010", region: "west", name: "협재해수욕장" };
const SEONG: Stamp = { spot: "C002", region: "east", name: "성산일출봉" };

function stamps(...list: [string, Stamp][]): Progress {
  return list.reduce((p, [id, s]) => stampMission(p, id, s), EMPTY_PROGRESS);
}

describe("수첩 저장", () => {
  it("저장한 것을 그대로 다시 읽어요", () => {
    const store = memoryStore();
    const p = seeFriend(seeWord(stamps(["m1", WOL]), "불턱"), "cs1", "소라");
    saveProgress(store, p);
    expect(readProgress(store)).toEqual(p);
  });

  it("없거나 깨졌거나 저장소가 막혀도 빈 수첩", () => {
    expect(readProgress(memoryStore())).toEqual(EMPTY_PROGRESS);
    expect(readProgress(memoryStore({ "kkoma-progress": "{깨짐" }))).toEqual(EMPTY_PROGRESS);
    expect(readProgress(broken)).toEqual(EMPTY_PROGRESS);
    expect(readProgress(null)).toEqual(EMPTY_PROGRESS);
    expect(() => saveProgress(broken, EMPTY_PROGRESS)).not.toThrow();
  });

  it("모양이 틀린 칸만 버려요", () => {
    const raw = JSON.stringify({
      stamps: { ok: WOL, bad: { spot: "C9", region: "moon", name: "x" }, nope: 3 },
      words: ["테왁", 7],
      friends: { a: "소라", b: 1 },
    });
    expect(readProgress(memoryStore({ "kkoma-progress": raw }))).toEqual({ stamps: { ok: WOL }, words: ["테왁"], friends: { a: "소라" } });
  });
});

describe("스탬프 · 도감", () => {
  it("같은 미션 · 낱말 · 친구는 한 번만", () => {
    const p = stamps(["m1", WOL]);
    expect(stampMission(p, "m1", WOL)).toBe(p);
    const w = seeWord(p, "물질");
    expect(seeWord(w, "물질")).toBe(w);
    const f = seeFriend(p, "cs1", "소라");
    expect(seeFriend(f, "cs1", "소라")).toBe(f);
  });

  it("빈 수첩인지", () => {
    expect(isEmptyProgress(EMPTY_PROGRESS)).toBe(true);
    expect(isEmptyProgress(seeWord(EMPTY_PROGRESS, "불턱"))).toBe(false);
  });
});

describe("배지", () => {
  it("한 명소에서 2개를 해야 명소 배지", () => {
    expect(placeBadges(stamps(["m1", WOL]))).toEqual([]);
    expect(placeBadges(stamps(["m1", WOL], ["m2", WOL]))).toEqual([{ ...WOL, stamps: 2 }]);
  });

  it("명소 진행은 동 → 서 → 남 → 북 순서", () => {
    const p = stamps(["h1", HYEOP], ["m1", WOL]);
    expect(spotProgress(p).map((s) => s.spot)).toEqual(["C001", "C010"]);
  });

  it("권역 배지는 그 권역 명소 배지가 하나라도 있으면", () => {
    const p = stamps(["m1", WOL], ["m2", WOL], ["h1", HYEOP]);
    expect(regionBadges(p)).toEqual(["east"]);
    expect(badgesByRegion(p)).toEqual({ east: 1, west: 0, south: 0, north: 0 });
  });
});

describe("크루 성장", () => {
  it("배지 0 새싹 → 1 탐험가 → 2 이상 대장", () => {
    expect(crewLevel(0)).toBe("sprout");
    expect(crewLevel(1)).toBe("explorer");
    expect(crewLevel(2)).toBe("captain");
    expect(crewLevel(5)).toBe("captain");
  });

  it("권역 배지 둘이면 그 권역 크루가 대장", () => {
    const p = stamps(["m1", WOL], ["m2", WOL], ["s1", SEONG], ["s2", SEONG]);
    expect(crewLevel(badgesByRegion(p).east)).toBe("captain");
    expect(REGION_CREW.east).toBe("tewagi");
  });

  it("탐험가까지 남은 미션: 한 명소에서 2개를 채우는 데 가장 가까운 명소 기준", () => {
    expect(missionsToExplorer(stamps(), "east")).toBe(2);
    expect(missionsToExplorer(stamps(["m1", WOL]), "east")).toBe(1);
    expect(missionsToExplorer(stamps(["m1", WOL]), "west")).toBe(2);
    expect(missionsToExplorer(stamps(["m1", WOL], ["m2", WOL]), "east")).toBe(0);
  });

  it("있는 한마디보다 많이 열지 않아요", () => {
    expect(unlockedLines("sprout", 1)).toBe(0);
    expect(unlockedLines("explorer", 1)).toBe(1);
    expect(unlockedLines("captain", 1)).toBe(1);
    expect(unlockedLines("captain", 3)).toBe(2);
  });
});

describe("다음 이야기", () => {
  it("아직 안 간 권역 중 첫 번째, 다 가 봤으면 null", () => {
    expect(nextRegion(EMPTY_PROGRESS)).toBe("east");
    expect(nextRegion(stamps(["m1", WOL]))).toBe("west");
    const all = stamps(["m1", WOL], ["h1", HYEOP], ["s", { spot: "S", region: "south", name: "s" }], ["n", { spot: "N", region: "north", name: "n" }]);
    expect(nextRegion(all)).toBeNull();
  });

  it("네 언어 예고 글", () => {
    expect(NOTEBOOK_TEXT.ko.next("숨비", "남쪽")).toBe("숨비가 남쪽 바다에서 기다려!");
    expect(NOTEBOOK_TEXT.en.next("Sumbi", "South")).toBe("Sumbi is waiting by the south sea!");
    for (const lang of ["ko", "en", "ja", "zh"] as const) {
      expect(NOTEBOOK_TEXT[lang].title.length).toBeGreaterThan(0);
      expect(Object.keys(NOTEBOOK_TEXT[lang].level)).toEqual(["sprout", "explorer", "captain"]);
    }
  });
});

describe("대장 새 한마디", () => {
  it("네 크루 · 네 언어 모두 있고 비지 않아요", () => {
    for (const id of ["tewagi", "gujaengi", "sumbi", "sungsungi"] as const) {
      for (const lang of ["ko", "en", "ja", "zh"] as const) expect(CREW_DONE_LINE[id][lang].length).toBeGreaterThan(5);
    }
  });
});
