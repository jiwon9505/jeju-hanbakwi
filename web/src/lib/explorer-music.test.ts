import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BEATS_PER_BAR, MELODY_BARS, beatsToSeconds, buildLoop, isPentatonic, loopBeats, midiToHz } from "./explorer-music";

describe("배경음악 악보", () => {
  it("제주 밤바다 창작 어쿠스틱 배경음악 파일이 public/audio 에 있다", () => {
    expect(existsSync("public/audio/jeju-night-bgm.mp3")).toBe(true);
  });
  it("마디마다 정확히 4박", () => {
    for (const bar of MELODY_BARS) {
      expect(bar.reduce((sum, [, beats]) => sum + beats, 0)).toBe(BEATS_PER_BAR);
    }
  });

  it("모든 음이 도 장조 5음계라 겹쳐도 맑게", () => {
    for (const e of buildLoop()) expect(isPentatonic(e.midi)).toBe(true);
  });

  it("한 바퀴 안에서 시간 순서로, 끝을 넘지 않음", () => {
    const events = buildLoop();
    const total = loopBeats();
    expect(total).toBe(32);
    for (let i = 1; i < events.length; i++) expect(events[i].start).toBeGreaterThanOrEqual(events[i - 1].start);
    for (const e of events) expect(e.start + e.beats).toBeLessThanOrEqual(total);
    expect(events.filter((e) => e.voice === "bass")).toHaveLength(16);
  });

  it("박 → 초, 음 → 진동수", () => {
    expect(beatsToSeconds(96, 96)).toBe(60);
    expect(midiToHz(69)).toBe(440);
    expect(midiToHz(81)).toBeCloseTo(880);
  });
});
