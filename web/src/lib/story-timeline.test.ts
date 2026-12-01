import { describe, expect, it } from "vitest";
import { WORDS } from "./explorer-data";
import { STORY_CAPTIONS } from "./explorer-i18n";
import type { Lang } from "./explorer-types";
import { advance, evenShots, formatClock, progressOf, shotAt, shotStart, stepShot, totalMs } from "./story-timeline";

const LANGS: Lang[] = ["ko", "en", "ja", "zh"];
const SHOTS = [1000, 2000, 3000]; // 0~1초 · 1~3초 · 3~6초

describe("영상 시간 계산", () => {
  it("전체 길이와 컷 시작 시각", () => {
    expect(totalMs(SHOTS)).toBe(6000);
    expect(shotStart(SHOTS, 0)).toBe(0);
    expect(shotStart(SHOTS, 2)).toBe(3000);
    expect(shotStart(SHOTS, 9)).toBe(6000); // 범위를 넘으면 끝
  });

  it("시각에 맞는 컷, 끝난 뒤에는 마지막 컷", () => {
    expect(shotAt(SHOTS, 0)).toBe(0);
    expect(shotAt(SHOTS, 999)).toBe(0);
    expect(shotAt(SHOTS, 1000)).toBe(1);
    expect(shotAt(SHOTS, 5999)).toBe(2);
    expect(shotAt(SHOTS, 99999)).toBe(2);
    expect(shotAt([], 500)).toBe(0); // 컷이 없어도 죽지 않음
  });

  it("진행 막대는 0~1 사이", () => {
    expect(progressOf(SHOTS, 3000)).toBe(0.5);
    expect(progressOf(SHOTS, -5)).toBe(0);
    expect(progressOf(SHOTS, 9000)).toBe(1);
    expect(progressOf([], 10)).toBe(0);
  });

  it("시간이 흐르면 앞으로, 끝에 닿으면 멈춤", () => {
    expect(advance(SHOTS, 1000, 500)).toEqual({ elapsed: 1500, ended: false });
    expect(advance(SHOTS, 5800, 500)).toEqual({ elapsed: 6000, ended: true });
  });

  it("다음 · 앞 장면은 컷의 처음으로", () => {
    expect(stepShot(SHOTS, 1500, 1)).toBe(3000);
    expect(stepShot(SHOTS, 4000, 1)).toBe(3000); // 마지막 컷에서는 그대로
    expect(stepShot(SHOTS, 1500, -1)).toBe(0); // 지금 컷을 0.5초만 봤으면 앞 컷으로
    expect(stepShot(SHOTS, 4500, -1)).toBe(3000); // 1초 넘게 봤으면 지금 컷 처음으로
    expect(stepShot(SHOTS, 200, -1)).toBe(0);
  });

  it("시계 글자", () => {
    expect(formatClock(0)).toBe("0:00");
    expect(formatClock(12500)).toBe("0:12");
    expect(formatClock(65000)).toBe("1:05");
  });
});

describe("해녀 삼춘 영상 네 편", () => {
  it("낱말 카드마다 서로 다른 영상이 있음", () => {
    const ids = WORDS.map((w) => w.video);
    expect(new Set(ids).size).toBe(WORDS.length);
    for (const id of ids) expect(STORY_CAPTIONS[id]).toBeDefined();
  });

  it("네 언어 자막의 장면 수가 같고, 3~4컷 · 15~30초", () => {
    for (const [id, byLang] of Object.entries(STORY_CAPTIONS)) {
      const n = byLang.ko.length;
      expect(n, id).toBeGreaterThanOrEqual(3);
      expect(n, id).toBeLessThanOrEqual(4);
      for (const lang of LANGS) expect(byLang[lang].length, `${id} ${lang}`).toBe(n);
      const ms = totalMs(evenShots(n));
      expect(ms).toBeGreaterThanOrEqual(15000);
      expect(ms).toBeLessThanOrEqual(30000);
    }
  });

  it("다른 언어 자막에 한글이 섞이지 않음", () => {
    const HANGUL = /[가-힣]/;
    for (const byLang of Object.values(STORY_CAPTIONS)) {
      for (const lang of LANGS.filter((l) => l !== "ko")) {
        for (const line of byLang[lang]) expect(HANGUL.test(line), line).toBe(false);
      }
    }
  });
});
