import { describe, expect, it } from "vitest";
import { KID_FOOD_PLACES, SEA_FOODS } from "./explorer-data";
import { naverMapUrl, placesFor } from "./kid-food";

const HANGUL = /[가-힣]/;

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
  it("모든 식당은 목록에 있는 메뉴이고, 확인된 아이 편의가 하나 이상 있어요", () => {
    const dishes = new Set(SEA_FOODS.map((f) => f.name));
    for (const p of KID_FOOD_PLACES) {
      expect(dishes.has(p.dish), p.name).toBe(true);
      expect(p.perks.length, p.name).toBeGreaterThan(0);
    }
  });
  it("다른 언어 동네 이름에 한글이 섞이지 않아요", () => {
    for (const p of KID_FOOD_PLACES) for (const l of ["en", "ja", "zh"] as const) expect(HANGUL.test(p.area[l]), `${p.name} ${l}`).toBe(false);
  });
  it("고른 메뉴의 식당만 골라요", () => {
    expect(placesFor("보말칼국수", KID_FOOD_PLACES).every((p) => p.dish === "보말칼국수")).toBe(true);
    expect(placesFor("없는 메뉴", KID_FOOD_PLACES)).toEqual([]);
  });
});
