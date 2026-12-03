import { describe, expect, it } from "vitest";
import { checklistProgress, isCleared, isTrash, makeRound, starsFor, tap, trashCount } from "./beach-game";
import { UI_TEXT } from "./explorer-i18n";

describe("바닷가 쓰레기 줍기 — 판 만들기", () => {
  it("쓰레기 8 + 바다 친구 4, 같은 씨앗이면 늘 같은 배치", () => {
    const a = makeRound(1);
    expect(a.items).toHaveLength(12);
    expect(trashCount(a)).toBe(8);
    expect(a.items.filter((it) => !isTrash(it.kind))).toHaveLength(4);
    expect(makeRound(1)).toEqual(a);
    expect(makeRound(2).items.map((it) => it.x)).not.toEqual(a.items.map((it) => it.x));
  });

  it("모두 모래밭 안에, 서로 너무 겹치지 않게", () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const { items } = makeRound(seed);
      for (const it of items) {
        expect(it.x).toBeGreaterThanOrEqual(8);
        expect(it.x).toBeLessThanOrEqual(92);
        expect(it.y).toBeGreaterThanOrEqual(36);
        expect(it.y).toBeLessThanOrEqual(88);
      }
      let closest = Infinity;
      items.forEach((a, i) => items.slice(i + 1).forEach((b) => (closest = Math.min(closest, Math.hypot(a.x - b.x, a.y - b.y)))));
      expect(closest).toBeGreaterThan(6); // 손가락으로 누를 수 있을 만큼은 떨어져 있어요
    }
  });
});

describe("바닷가 쓰레기 줍기 — 누르기", () => {
  it("쓰레기는 줍고, 바다 친구는 건드린 횟수만 늘어요", () => {
    let s = makeRound(3);
    const trash = s.items.find((it) => isTrash(it.kind))!;
    const friend = s.items.find((it) => !isTrash(it.kind))!;
    s = tap(s, trash.id);
    expect(s.picked).toEqual([trash.id]);
    expect(s.last).toBe("trash");
    s = tap(s, friend.id);
    expect(s.mistakes).toBe(1);
    expect(s.last).toBe("friend");
    expect(s.picked).toHaveLength(1); // 친구는 주운 것에 안 들어가요
    expect(tap(s, trash.id)).toBe(s); // 이미 주운 쓰레기는 그대로
  });

  it("쓰레기를 다 주우면 끝(done), 끝난 판은 더 바뀌지 않아요", () => {
    let s = makeRound(4);
    for (const it of s.items.filter((x) => isTrash(x.kind))) s = tap(s, it.id);
    expect(isCleared(s)).toBe(true);
    expect(s.last).toBe("done");
    const friend = s.items.find((it) => !isTrash(it.kind))!;
    expect(tap(s, friend.id)).toBe(s);
  });

  it("별: 0번 → 3개, 1~2번 → 2개, 3번부터 → 1개", () => {
    expect(starsFor(0)).toBe(3);
    expect(starsFor(1)).toBe(2);
    expect(starsFor(2)).toBe(2);
    expect(starsFor(3)).toBe(1);
  });
});

describe("바닷가 미션 체크리스트", () => {
  it("체크한 수를 틀에 넣고, 다 체크하면 done", () => {
    expect(checklistProgress("{n} / {total} 체크", [true, false, false])).toEqual({ text: "1 / 3 체크", done: false });
    expect(checklistProgress("{n} / {total} 체크", [true, true])).toEqual({ text: "2 / 2 체크", done: true });
    expect(checklistProgress("{n} / {total}", []).done).toBe(false);
  });

  it("체크리스트에 돌고래 관찰 주의 · 구명조끼 · 119 가 4개 언어로 들어 있다", () => {
    expect(UI_TEXT.ko.plogRule6).toContain("과태료");
    expect(UI_TEXT.ko.plogRule7).toContain("구명조끼");
    for (const lang of ["ko", "en", "ja", "zh"] as const) {
      expect(UI_TEXT[lang].plogRule7).toContain("119");
      expect(UI_TEXT[lang].plogProgress).toContain("{n}");
      expect(UI_TEXT[lang].plogProgress).toContain("{total}");
    }
  });
});
