import { describe, expect, it } from "vitest";
import { activeTab, BOTTOM_TABS, SECTION_TAB, tabLabel } from "./bottom-tabs";
import { UI_TEXT } from "./explorer-i18n";

const LANGS = ["ko", "en", "ja", "zh"] as const;

describe("아래 탭", () => {
  it("앱 하단 탭과 같은 다섯 개 · 같은 순서", () => {
    expect(BOTTOM_TABS.map((b) => b.icon)).toEqual(["home", "map", "words", "sea", "promise"]);
    expect(tabLabel("home", UI_TEXT.ko, "ko")).toBe("홈");
    expect(BOTTOM_TABS.map((b) => tabLabel(b.id, UI_TEXT.ko, "ko"))).toEqual(["홈", "해안 지도", "바다 낱말", "바닷속 친구", "약속 · 안내"]);
  });

  it("4개 언어 모두 이름이 비어 있지 않아요", () => {
    for (const lang of LANGS) for (const b of BOTTOM_TABS) expect(tabLabel(b.id, UI_TEXT[lang], lang).length).toBeGreaterThan(0);
  });

  it("게임 · 마무리 구역은 앱처럼 '약속 · 안내' 탭", () => {
    expect(Object.fromEntries(SECTION_TAB)).toMatchObject({ game: "manners", bye: "manners" });
  });
});

describe("activeTab", () => {
  const tops = [
    { tab: "coast" as const, top: 800 },
    { tab: "words" as const, top: 2000 },
    { tab: "sealife" as const, top: 3000 },
    { tab: "manners" as const, top: 4000 },
  ];

  it("아직 어느 구역도 안 지났으면 홈", () => {
    expect(activeTab(tops, 100)).toBe("home");
  });

  it("기준선을 지난 구역 가운데 가장 아래 것", () => {
    expect(activeTab(tops, 800)).toBe("coast");
    expect(activeTab(tops, 2500)).toBe("words");
    expect(activeTab(tops, 99999)).toBe("manners");
  });

  it("없는 구역(null)은 건너뛰어요", () => {
    expect(activeTab([{ tab: "coast", top: null }, { tab: "words", top: 10 }], 500)).toBe("words");
    expect(activeTab([], 500)).toBe("home");
  });
});
