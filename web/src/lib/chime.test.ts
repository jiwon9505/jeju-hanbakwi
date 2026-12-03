import { describe, expect, it } from "vitest";
import { BOING, checklistSound, chimeLength, clapBursts, DING_DONG_DANG, SPARKLE } from "./chime";
import { midiToHz } from "./explorer-music";

describe("딩동댕 효과음", () => {
  it("세 음이 차례로 올라가요 (도 → 미 → 높은 도)", () => {
    expect(DING_DONG_DANG.map((n) => n.midi)).toEqual([72, 76, 84]);
    const at = DING_DONG_DANG.map((n) => n.at);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(midiToHz(84)).toBeCloseTo(midiToHz(72) * 2); // 마지막 '댕'은 첫 음보다 한 옥타브 위
  });

  it("1초 안에 끝나요(퀴즈 흐름을 막지 않게)", () => {
    expect(chimeLength(DING_DONG_DANG)).toBeLessThan(1);
    expect(chimeLength([])).toBe(0);
  });
});

describe("띠용 효과음", () => {
  it("낮게 시작해 휙 올라갔다가 조금 내려와요", () => {
    expect(BOING.peak).toBeGreaterThan(BOING.from);
    expect(BOING.to).toBeLessThan(BOING.peak);
    expect(BOING.to).toBeGreaterThan(BOING.from);
    expect(BOING.rise).toBeLessThan(BOING.len);
  });

  it("1초 안에 끝나고, 딩동댕보다 낮은 소리라 정답과 헷갈리지 않아요", () => {
    expect(BOING.len).toBeLessThan(1);
    expect(BOING.peak).toBeLessThan(Math.min(...DING_DONG_DANG.map((n) => 440 * 2 ** ((n.midi - 69) / 12))));
  });
});

describe("미션 체크리스트 소리", () => {
  it("띠리링은 네 음이 빠르게 올라가고 0.5초 안에 끝나요", () => {
    const m = SPARKLE.map((n) => n.midi);
    expect([...m].sort((a, b) => a - b)).toEqual(m);
    expect(new Set(m).size).toBe(4);
    expect(chimeLength(SPARKLE)).toBeLessThanOrEqual(0.5);
  });

  it("칸을 켜면 띠리링, 끄면 조용히, 다 채우면 박수", () => {
    expect(checklistSound([false, false], [true, false])).toBe("tick");
    expect(checklistSound([true, false], [false, false])).toBe("none");
    expect(checklistSound([true, false], [true, true])).toBe("done");
    expect(checklistSound([true, true], [true, false])).toBe("none");
    expect(checklistSound([], [])).toBe("none");
  });

  it("박수는 '짝짝 짝짝짝' 세 번, 차례대로 짧게 터져요", () => {
    const c = clapBursts();
    expect(c).toHaveLength(3 * 5 * 3);
    const at = c.map((b) => b.at);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(c.every((b) => b.len > 0 && b.len <= 0.1 && b.gain > 0 && b.gain <= 1)).toBe(true);
    expect(Math.max(...c.map((b) => b.at + b.len))).toBeLessThan(3);
    expect(clapBursts(1)).toHaveLength(15);
  });
});
