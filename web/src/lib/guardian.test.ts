import { describe, expect, it } from "vitest";
import { UI_TEXT } from "./explorer-i18n";
import { GUARDIAN_LINKS, GUARDIAN_TEXT, guardianContacts, guardianLevelLabel, guardianRules, guardianSignals } from "./guardian";
import type { SeaConditions } from "./sea-signal";

const LANGS = ["ko", "en", "ja", "zh"] as const;

const data: SeaConditions = {
  items: [
    { region: "east", level: "green", wave_m: 0.4, wind_ms: 3, rain_prob: 0, reasons: [] },
    { region: "south", level: "red", wave_m: 2, wind_ms: 15, rain_prob: 10, reasons: ["wave", "wind"] },
  ],
  fetched_at: null,
  source: "Open-Meteo",
  source_url: "",
  official_links: [],
};

describe("guardianSignals", () => {
  it("네 권역을 동 · 서 · 남 · 북 순서로, 빠진 권역은 정보 없음", () => {
    expect(guardianSignals(data)).toEqual([
      { region: "east", level: "green" },
      { region: "west", level: "unknown" },
      { region: "south", level: "red" },
      { region: "north", level: "unknown" },
    ]);
  });

  it("서버가 꺼지면(null) 넷 다 정보 없음 — '안전'으로 보이지 않아요", () => {
    const list = guardianSignals(null);
    expect(list.every((s) => s.level === "unknown")).toBe(true);
    for (const lang of LANGS) expect(guardianLevelLabel("unknown", lang)).toBe(GUARDIAN_TEXT[lang].unknown);
    expect(guardianLevelLabel("unknown", "ko")).toBe("정보 없음 — 공식 안내 확인");
    expect(guardianLevelLabel("green", "ko")).toBe("주의해서 가능");
  });
});

describe("안전수칙 · 긴급 전화 · 링크", () => {
  it("안전수칙 5개는 이미 있는 문구 그대로, 4개 언어 모두 빈 글이 없어요", () => {
    for (const lang of LANGS) {
      const rules = guardianRules(UI_TEXT[lang]);
      expect(rules).toHaveLength(5);
      expect(rules.every((r) => r.trim().length > 0)).toBe(true);
    }
    const ko = guardianRules(UI_TEXT.ko);
    expect(ko[0]).toBe(UI_TEXT.ko.safeWater);
    expect(ko[4]).toBe(`${UI_TEXT.ko.r3}: ${UI_TEXT.ko.r3d}`);
  });

  it("긴급 전화는 119 · 112 · 1330 순서", () => {
    for (const lang of LANGS) expect(guardianContacts(lang).map((c) => c.number)).toEqual(["119", "112", "1330"]);
    expect(guardianContacts("ko")[0]).toMatchObject({ tel: "119", urgent: true, name: "긴급 구조" });
  });

  it("공식 링크는 기상청 바다날씨 · 바다누리 물때", () => {
    expect(GUARDIAN_LINKS.map((l) => l.key)).toEqual(["sea_weather", "tide"]);
    expect(GUARDIAN_LINKS.every((l) => l.url.startsWith("https://"))).toBe(true);
  });

  it("보호자 문구는 4개 언어 모두 같은 칸을 가져요", () => {
    const keys = Object.keys(GUARDIAN_TEXT.ko).sort();
    for (const lang of LANGS) {
      expect(Object.keys(GUARDIAN_TEXT[lang]).sort()).toEqual(keys);
      expect(Object.values(GUARDIAN_TEXT[lang]).every((v) => v.length > 0)).toBe(true);
    }
  });
});
