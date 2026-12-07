import { describe, expect, it } from "vitest";
import {
  DEFAULT_PAGE_SIZE,
  exploreHref,
  filtersKey,
  hasActiveFilter,
  parseExploreQuery,
  parsePageSize,
  spotsQuery,
} from "./spots";

describe("spotsQuery", () => {
  it("처음 요청(cursor 없음 또는 null)에는 cursor 를 붙이지 않는다", () => {
    expect(spotsQuery({ size: 20 })).toBe("?size=20");
    expect(spotsQuery({ q: "폭포", cursor: null, size: 20 })).toBe("?q=%ED%8F%AD%ED%8F%AC&size=20");
  });

  it("이어지는 요청에는 같은 검색어 · 필터와 함께 cursor 를 붙인다", () => {
    const query = spotsQuery({ q: "바다", area: "동부", indoor: false, cursor: 20, size: 20 });
    const parsed = new URLSearchParams(query);
    expect(parsed.get("q")).toBe("바다");
    expect(parsed.get("area")).toBe("동부");
    expect(parsed.get("indoor")).toBe("false");
    expect(parsed.get("cursor")).toBe("20");
    expect(parsed.get("size")).toBe("20");
  });

  it("앞뒤 공백만 있는 검색어는 빠진다", () => {
    expect(spotsQuery({ q: "   ", size: 20 })).toBe("?size=20");
  });
});

describe("parseExploreQuery · exploreHref · filtersKey", () => {
  it("URL 쿼리를 화면 상태와 서버 필터로 바꾼다", () => {
    const state = parseExploreQuery(new URLSearchParams("q=오름&area=동부&indoor=true&size=5"));
    expect(state.q).toBe("오름");
    expect(state.area).toBe("동부");
    expect(state.indoorText).toBe("true");
    expect(state.size).toBe(5);
    expect(state.filters).toEqual({ q: "오름", theme: undefined, area: "동부", category: undefined, indoor: true });
    expect(hasActiveFilter(state.filters)).toBe(true);
  });

  it("size 가 범위를 벗어나거나 숫자가 아니면 기본값(20)으로 돌린다", () => {
    expect(parsePageSize(null)).toBe(DEFAULT_PAGE_SIZE);
    expect(parsePageSize("0")).toBe(DEFAULT_PAGE_SIZE);
    expect(parsePageSize("51")).toBe(DEFAULT_PAGE_SIZE);
    expect(parsePageSize("abc")).toBe(DEFAULT_PAGE_SIZE);
    expect(parsePageSize("10")).toBe(10);
  });

  it("필터를 바꾸면 filtersKey 도 달라져 커서를 버리고 처음부터 받게 된다", () => {
    expect(filtersKey({ area: "동부" }, 20)).not.toBe(filtersKey({ area: "서부" }, 20));
    expect(filtersKey({ q: "폭포" }, 20)).not.toBe(filtersKey({ q: "오름" }, 20));
  });

  it("exploreHref 는 바꾼 항목만 덮어쓰고 빈 값은 주소에서 뺀다", () => {
    const base = parseExploreQuery(new URLSearchParams("q=바다&area=동부"));
    expect(exploreHref("/explore", base, { area: "" })).toBe("/explore?q=%EB%B0%94%EB%8B%A4");
    expect(exploreHref("/explore", base, { theme: "오름" })).toBe(
      "/explore?q=%EB%B0%94%EB%8B%A4&theme=%EC%98%A4%EB%A6%84&area=%EB%8F%99%EB%B6%80",
    );
  });
});
