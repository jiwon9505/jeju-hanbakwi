import { describe, expect, it } from "vitest";
import { chimeLength, DING_DONG_DANG } from "./chime";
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
