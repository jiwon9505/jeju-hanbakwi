import { describe, expect, it } from "vitest";
import { initialPhase, isStartKey, sectionFromHash, startPhase } from "./explorer-intro";

describe("시작 화면 — 주소 해시", () => {
  it("첫 화면 구역을 가리키면 그 id", () => {
    expect(sectionFromHash("#coast")).toBe("coast");
    expect(sectionFromHash("#sealife")).toBe("sealife");
    expect(sectionFromHash("manners")).toBe("manners");
    expect(sectionFromHash("#game")).toBe("game");
    expect(sectionFromHash("#honey-tip")).toBe("honey-tip"); // 허니-팁 바로가기도 시작 화면을 건너뛰어요
  });

  it("빈 해시 · 모르는 구역은 null", () => {
    expect(sectionFromHash("")).toBeNull();
    expect(sectionFromHash("#")).toBeNull();
    expect(sectionFromHash("#story-open-bulteok")).toBeNull();
    expect(sectionFromHash("#COAST")).toBeNull();
  });

  it("구역 링크로 들어오면 시작 화면을 건너뜀", () => {
    expect(initialPhase("#words")).toBe("done");
    expect(initialPhase("")).toBe("intro");
    expect(initialPhase("#nowhere")).toBe("intro");
  });
});

describe("시작 화면 — 전환", () => {
  it("움직임을 켜면 나가는 움직임을 거침", () => {
    expect(startPhase("intro", false)).toBe("leaving");
  });

  it("움직임을 끄면 바로 열림", () => {
    expect(startPhase("intro", true)).toBe("done");
  });

  it("이미 시작했으면 그대로", () => {
    expect(startPhase("leaving", false)).toBe("leaving");
    expect(startPhase("done", true)).toBe("done");
  });

  it("Enter · Space 만 시작 키", () => {
    expect(isStartKey("Enter")).toBe(true);
    expect(isStartKey(" ")).toBe(true);
    expect(isStartKey("Spacebar")).toBe(true);
    expect(isStartKey("Escape")).toBe(false);
    expect(isStartKey("a")).toBe(false);
  });
});
