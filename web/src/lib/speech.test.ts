import { describe, expect, it } from "vitest";
import { pickVoice } from "./speech";

const v = (name: string, lang: string) => ({ name, lang });

describe("자연스러운 음성 고르기", () => {
  it("Natural · Online 음성을 먼저, 그다음 Google, 나머지", () => {
    const voices = [v("Microsoft Heami - Korean", "ko-KR"), v("Google 한국의", "ko-KR"), v("Microsoft SunHi Online (Natural) - Korean", "ko-KR")];
    expect(pickVoice(voices, "ko-KR")?.name).toContain("SunHi Online (Natural)");
    expect(pickVoice(voices.slice(0, 2), "ko-KR")?.name).toBe("Google 한국의");
    expect(pickVoice(voices.slice(0, 1), "ko-KR")?.name).toBe("Microsoft Heami - Korean");
  });

  it("다른 언어 음성은 고르지 않고, 언어가 정확히 같은 것을 먼저", () => {
    const voices = [v("Samantha", "en-US"), v("Kyoko", "ja-JP")];
    expect(pickVoice(voices, "ko-KR")).toBeNull();
    const zh = [v("Google 普通话", "zh-CN"), v("Microsoft HanHan", "zh-TW")];
    expect(pickVoice(zh, "zh-TW")?.name).toBe("Microsoft HanHan");
    expect(pickVoice([v("Android ko", "ko_KR")], "ko-KR")?.name).toBe("Android ko");
  });
});
