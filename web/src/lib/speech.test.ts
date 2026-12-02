import { describe, expect, it } from "vitest";
import { isMaleVoice, pickVoice } from "./speech";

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

describe("남자아이 목소리(바당이)", () => {
  const ko = [
    v("Microsoft SunHi Online (Natural) - Korean", "ko-KR"),
    v("Microsoft InJoon Online (Natural) - Korean", "ko-KR"),
    v("Google 한국의", "ko-KR"),
  ];

  it("남자 음성 이름을 알아봐요", () => {
    expect(isMaleVoice("Microsoft InJoon Online (Natural) - Korean")).toBe(true);
    expect(isMaleVoice("Microsoft Hyunsu Online (Natural)")).toBe(true);
    expect(isMaleVoice("Microsoft SunHi Online (Natural) - Korean")).toBe(false);
    expect(isMaleVoice("Google UK English Female")).toBe(false);
  });

  it("male 이면 자연스러운 남자 음성을 먼저, 없으면 자연스러운 음성", () => {
    expect(pickVoice(ko, "ko-KR", "male")?.name).toContain("InJoon");
    expect(pickVoice(ko, "ko-KR")?.name).toContain("SunHi"); // 고르지 않으면 원래 순서(먼저 나온 자연스러운 음성)
    expect(pickVoice([ko[0], ko[2]], "ko-KR", "male")?.name).toContain("SunHi");
  });

  it("female 이면 여자 음성을 먼저(해녀 할머니 목소리), 남자 음성만 있으면 그거라도", () => {
    const male = ko.filter((x) => isMaleVoice(x.name));
    expect(isMaleVoice(pickVoice(ko, "ko-KR", "female")!.name)).toBe(false);
    expect(pickVoice(male, "ko-KR", "female")?.name).toBe(pickVoice(male, "ko-KR")?.name);
  });

  it("안드로이드 Google 음성 이름(ko-kr-x-kod-local)도 남자 · 여자를 알아봐요", () => {
    expect(isMaleVoice("ko-kr-x-kod-local")).toBe(true);
    expect(isMaleVoice("ko-kr-x-ism-local")).toBe(false);
    const android = [v("ko-kr-x-ism-local", "ko-KR"), v("ko-kr-x-kod-local", "ko-KR")];
    expect(pickVoice(android, "ko-KR", "male")?.name).toBe("ko-kr-x-kod-local");
    expect(pickVoice(android, "ko-KR", "female")?.name).toBe("ko-kr-x-ism-local");
  });
});
