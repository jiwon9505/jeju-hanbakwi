import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { REAL_STORY_VIDEOS, storyCaption } from "./explorer-data";

describe("해녀 영상 번역 자막", () => {
  it("한국어 화면은 자막 파일 없음(영상에 박혀 있음)", () => {
    expect(storyCaption("/haenyeo-video/tewak.mp4", "ko")).toBeNull();
  });

  it("영 · 일 · 중 자막 파일이 영상마다 있고, 장면 3개 · 위쪽 자리", () => {
    for (const video of Object.values(REAL_STORY_VIDEOS)) {
      for (const lang of ["en", "ja", "zh"] as const) {
        const src = storyCaption(video as string, lang) as string;
        expect(src).toBe((video as string).replace(".mp4", `.${lang}.vtt`));
        expect(existsSync(`public${src}`)).toBe(true);
        const text = readFileSync(`public${src}`, "utf-8");
        expect(text.startsWith("WEBVTT")).toBe(true);
        expect(text.match(/-->.*line:12%/g)).toHaveLength(3);
      }
    }
  });
});
