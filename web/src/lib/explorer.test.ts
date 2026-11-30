import { describe, expect, it } from "vitest";
import { clampIndex, htmlLang, mapPercent, missionLabel, spotListTitle } from "./explorer";
import { SPOTS, WORDS } from "./explorer-data";
import { CREW_TEXT, UI_TEXT } from "./explorer-i18n";

describe("mapPercent", () => {
  it("지도 가운데는 50%", () => {
    expect(mapPercent(165, 85)).toEqual({ left: 50, top: 50 });
  });
});

describe("clampIndex", () => {
  it("목록보다 큰 번호는 마지막으로", () => {
    expect(clampIndex(6, 4)).toBe(3);
  });
  it("빈 목록이면 0", () => {
    expect(clampIndex(2, 0)).toBe(0);
  });
});

describe("spotListTitle", () => {
  it("언어마다 다른 제목", () => {
    expect(spotListTitle("west", 7, "ko")).toBe("서쪽 해안 명소 7곳");
    expect(spotListTitle("west", 7, "en")).toBe("West coast · 7 spots");
  });
});

describe("missionLabel / htmlLang", () => {
  it("미션 이름에 언어별 낱말을 붙인다", () => {
    expect(missionLabel("바당", "ko")).toBe("바당 미션");
    expect(missionLabel("바당", "en")).toBe("바당 mission");
  });
  it("중국어는 번체 표시", () => {
    expect(htmlLang("zh")).toBe("zh-Hant");
  });
});

describe("자료 점검", () => {
  it("모든 명소는 지도 안(330×170)에 있다", () => {
    for (const list of Object.values(SPOTS)) {
      for (const s of list) {
        expect(s.x).toBeGreaterThanOrEqual(0);
        expect(s.x).toBeLessThanOrEqual(330);
        expect(s.y).toBeGreaterThanOrEqual(0);
        expect(s.y).toBeLessThanOrEqual(170);
      }
    }
  });
  it("네 언어 모두 같은 문구 칸을 갖는다", () => {
    const keys = Object.keys(UI_TEXT.ko).sort();
    for (const lang of ["en", "ja", "zh"] as const) {
      expect(Object.keys(UI_TEXT[lang]).sort()).toEqual(keys);
    }
  });
  it("크루 이름은 언어마다 발음대로 적고, 한국어가 아니면 원래 이름을 곁에 둔다", () => {
    expect(CREW_TEXT.en.tewagi.name).toBe("Tewagi");
    expect(CREW_TEXT.ja.sumbi.name).toBe("スムビ");
    for (const lang of ["en", "ja", "zh"] as const) {
      for (const line of Object.values(CREW_TEXT[lang])) {
        expect(line.name.length).toBeGreaterThan(0);
        expect(line.sub.length).toBeGreaterThan(0);
      }
    }
  });
  it("낱말 뜻은 네 언어 모두 비어 있지 않다", () => {
    for (const w of WORDS) {
      expect(Object.values(w.meaning).every((m) => m.length > 0)).toBe(true);
    }
  });
});
