import { describe, expect, it } from "vitest";
import { laneSlots, pickSlot } from "./badang-lane";

describe("바당이 길 칸 고르기", () => {
  it("길 너비로 칸 수를 정해요", () => {
    expect(laneSlots(0, 48)).toBe(1);
    expect(laneSlots(96, 48)).toBe(3);
  });
  it("빈 칸이 없으면 null(숨어요)", () => {
    expect(pickSlot([false, false, false], 1)).toBeNull();
  });
  it("가까운 빈 칸 가운데 하나로 걸어가요", () => {
    expect(pickSlot([true, false, true, false], 1, () => 0)).toBe(0);
    expect(pickSlot([true, false, true, false], 1, () => 0.99)).toBe(2);
  });
  it("가까이 빈 칸이 없으면 가장 가까운 빈 칸으로, 단추 위에 서 있지 않아요", () => {
    const free = [false, false, false, false, false, false, false, false, false, true];
    expect(pickSlot(free, 0, () => 0)).toBe(9);
  });
  it("혼자 빈 칸이면 그 자리에 그대로", () => {
    expect(pickSlot([false, true, false], 1)).toBe(1);
  });
});
