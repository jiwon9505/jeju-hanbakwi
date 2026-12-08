import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { WORDS } from "./explorer-data";
import { UI_TEXT } from "./explorer-i18n";
import { BADANG_CLIPS, CREW_CLIPS, IMO_CLIP, usesRecording, WORD_CLIPS } from "./voice-clip";

describe("바당이 녹음", () => {
  it("바당이 인사 · 낱말 카드 · 크루 넷 · 해녀 이모 녹음 파일이 public 에 있다", () => {
    for (const src of [...Object.values(BADANG_CLIPS), ...Object.values(WORD_CLIPS), ...Object.values(CREW_CLIPS), IMO_CLIP]) expect(existsSync(`public${src}`)).toBe(true);
  });
  it("오늘의 바다 낱말 카드의 낱말마다 녹음이 있다", () => {
    for (const w of new Set(WORDS.map((x) => x.word))) expect(WORD_CLIPS[w]).toBeDefined();
  });
  it("마무리 인사는 제주어 새 녹음(bye.wav)으로, 한국어 화면에서 녹음을 튼다", () => {
    expect(UI_TEXT.ko.byeHello).toBe("오늘 혼디 놀아서 막 재미졌주!\n바당 여행 잘 허곡,\n제주 바당에서 또 보게!");
    expect(usesRecording("bye", "ko")).toBe(true);
    expect(BADANG_CLIPS.bye).toBe("/voice/badang/bye.wav");
    expect(usesRecording("bye", "en")).toBe(false);
    expect(usesRecording("hello", "ko")).toBe(true);
    expect(usesRecording("hello", "en")).toBe(false);
  });
});
