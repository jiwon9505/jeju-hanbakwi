import { describe, expect, it } from "vitest";
import { ADMIN_AI_EXAMPLES, formatPayloadEntries, isValidGeminiKey, OP_LABELS } from "./adminAi";

describe("adminAi 순수 도우미", () => {
  it("payload 칸을 한국어 항목과 값으로 보기 좋게 바꾼다", () => {
    const rows = formatPayloadEntries({
      name: "김녕해수욕장",
      region: "east",
      kind: "beach",
      hidden: true,
      caution: "",
    });
    expect(rows).toEqual([
      { label: "이름", value: "김녕해수욕장" },
      { label: "권역", value: "동쪽" },
      { label: "종류", value: "해변" },
      { label: "상태", value: "숨김" },
      { label: "주의 문구", value: "(비움)" },
    ]);
  });

  it("Gemini 키 형식을 검사한다(비어 있으면 서버 키 사용이라 통과)", () => {
    expect(isValidGeminiKey("")).toBe(true);
    expect(isValidGeminiKey("AIzaSyExampleKey1234567890abcd")).toBe(true);
    expect(isValidGeminiKey("short")).toBe(false);
    expect(isValidGeminiKey("AIzaSy bad space key 1234567890")).toBe(false);
  });

  it("예시 명령과 작업 이름 표가 비어 있지 않다", () => {
    expect(ADMIN_AI_EXAMPLES.length).toBeGreaterThanOrEqual(3);
    expect(OP_LABELS.create).toBe("새로 추가");
    expect(OP_LABELS.hide).toBe("숨김");
  });
});
