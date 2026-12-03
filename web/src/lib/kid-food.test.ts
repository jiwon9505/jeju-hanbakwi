import { describe, expect, it } from "vitest";
import { BENEFIT_GROUPS, FOOD_KINDS, KID_BENEFIT_PLACES, KID_FOOD_PLACES, SEA_FOOD_NAMES, SEA_FOODS } from "./explorer-data";
import { foodsOfKind, googleMapUrl, naverMapUrl, oldShopLabel, placesFor } from "./kid-food";

const HANGUL = /[가-힣]/;

describe("googleMapUrl", () => {
  it("검색어를 구글 지도 공식 검색 주소로 바꿔요", () => {
    expect(googleMapUrl("옥돔식당 모슬포")).toBe(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("옥돔식당 모슬포")}`);
    expect(googleMapUrl("a b")).toBe("https://www.google.com/maps/search/?api=1&query=a%20b");
  });
});

describe("naverMapUrl", () => {
  it("검색어를 주소에 안전하게 넣어요", () => {
    expect(naverMapUrl("옥돔식당 모슬포")).toBe(`https://map.naver.com/p/search/${encodeURIComponent("옥돔식당 모슬포")}`);
    expect(naverMapUrl("a b")).toBe("https://map.naver.com/p/search/a%20b");
  });
});

describe("메뉴별 아이 동반 식당", () => {
  it("메뉴마다 식당이 하나 이상 있어요", () => {
    for (const f of SEA_FOODS) expect(placesFor(f.name, KID_FOOD_PLACES).length, f.name).toBeGreaterThan(0);
  });
  it("모든 식당은 목록에 있는 메뉴이고, 확인된 아이 편의가 있거나 근거 한 줄(note)이 있어요", () => {
    const dishes = new Set(SEA_FOODS.map((f) => f.name));
    for (const p of KID_FOOD_PLACES) {
      expect(dishes.has(p.dish), p.name).toBe(true);
      expect(p.perks.length > 0 || p.note !== undefined, p.name).toBe(true);
    }
  });
  it("아이 편의가 확인 안 된 곳은 근거 한 줄에 '확인 못 했어요'를 적어요", () => {
    for (const p of KID_FOOD_PLACES.filter((x) => x.perks.length === 0)) expect(p.note?.ko, p.name).toContain("확인 못 했어요");
  });
  it("근거 한 줄의 다른 언어에 한글이 섞이지 않아요", () => {
    for (const p of KID_FOOD_PLACES) for (const l of ["en", "ja", "zh"] as const) if (p.note) expect(HANGUL.test(p.note[l]), `${p.name} ${l}`).toBe(false);
  });
  it("다른 언어 동네 이름에 한글이 섞이지 않아요", () => {
    for (const p of KID_FOOD_PLACES) for (const l of ["en", "ja", "zh"] as const) expect(HANGUL.test(p.area[l]), `${p.name} ${l}`).toBe(false);
  });
  it("같은 식당이 두 메뉴에 겹쳐 나오지 않아요", () => {
    const names = KID_FOOD_PLACES.map((p) => p.name);
    expect(new Set(names).size).toBe(names.length);
  });
  it("회 · 초밥에는 시장 가게와 회전초밥집을 넣지 않아요(숙소 포장 말고는 아이와 앉아 먹기 불편)", () => {
    for (const p of KID_FOOD_PLACES.filter((x) => x.dish === "회" || x.dish === "초밥")) {
      expect(p.area.ko + p.name, p.name).not.toContain("시장");
      expect(p.note?.ko ?? "", p.name).not.toMatch(/회전초밥(?! 아님)/);
    }
  });
  it("고른 메뉴의 식당만 골라요", () => {
    expect(placesFor("보말칼국수", KID_FOOD_PLACES).every((p) => p.dish === "보말칼국수")).toBe(true);
    expect(placesFor("없는 메뉴", KID_FOOD_PLACES)).toEqual([]);
  });
});

describe("어린이 혜택 식당", () => {
  it("한 곳 이상, 혜택 · 동네는 네 언어 모두 있고 다른 언어에 한글이 없어요", () => {
    expect(KID_BENEFIT_PLACES.length).toBeGreaterThan(0);
    for (const p of KID_BENEFIT_PLACES) {
      for (const l of ["ko", "en", "ja", "zh"] as const) expect(p.benefit[l].length, `${p.name} ${l}`).toBeGreaterThan(0);
      for (const l of ["en", "ja", "zh"] as const) {
        expect(HANGUL.test(p.benefit[l]), `${p.name} 혜택 ${l}`).toBe(false);
        expect(HANGUL.test(p.area[l]), `${p.name} 동네 ${l}`).toBe(false);
      }
    }
  });
  it("갈래 이름에 '어린이 혜택' 칸 표시(benefit)와 겹치는 것이 없어요", () => {
    expect((FOOD_KINDS as string[]).includes("benefit")).toBe(false);
  });
});

describe("음식 갈래(죽 · 구이 · 국·탕 · 면)", () => {
  it("갈래마다 음식이 하나 이상 있고, 모든 음식은 어느 한 갈래에 들어가요", () => {
    for (const k of FOOD_KINDS) expect(foodsOfKind(k, SEA_FOODS).length, k).toBeGreaterThan(0);
    const total = FOOD_KINDS.reduce((n, k) => n + foodsOfKind(k, SEA_FOODS).length, 0);
    expect(total).toBe(SEA_FOODS.length);
  });
  it("국·탕에는 갈치국 · 성게국 · 각재기국 · 맑은 해장국이 순서대로 들어가요", () => {
    expect(foodsOfKind("soup", SEA_FOODS).map((f) => f.name)).toEqual(["갈치국", "성게국", "각재기국", "맑은 해장국"]);
  });
});

describe("어린이 혜택 묶음(식당 · 호텔·리조트 뷔페)", () => {
  it("묶음마다 한 곳 이상, 모든 곳은 어느 한 묶음에 들어가요", () => {
    for (const g of BENEFIT_GROUPS) expect(KID_BENEFIT_PLACES.filter((p) => p.group === g).length, g).toBeGreaterThan(0);
    expect(KID_BENEFIT_PLACES.every((p) => BENEFIT_GROUPS.includes(p.group))).toBe(true);
  });
});

describe("노포 표시", () => {
  it("문을 연 해가 있으면 해까지, 없으면 노포만", () => {
    expect(oldShopLabel(1954, "ko")).toBe("노포 · 1954년부터");
    expect(oldShopLabel(1954, "en")).toBe("Old local favorite · since 1954");
    expect(oldShopLabel(0, "ja")).toBe("老舗");
  });
  it("노포로 넣은 곳은 출처를 근거 한 줄에 적어요", () => {
    for (const p of KID_FOOD_PLACES.filter((x) => x.since !== undefined)) expect(p.note, p.name).toBeDefined();
  });
});

describe("음식 이름 번역", () => {
  it("허니-팁 음식마다 영 · 일 · 중 이름이 있어요", () => {
    for (const food of SEA_FOODS) {
      const names = SEA_FOOD_NAMES[food.name];
      expect(names, food.name).toBeDefined();
      for (const lang of ["en", "ja", "zh"] as const) expect(names[lang].length, `${food.name} ${lang}`).toBeGreaterThan(0);
    }
  });
});
