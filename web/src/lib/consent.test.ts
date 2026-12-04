import { describe, expect, it } from "vitest";
import { canAgree, CONSENT_VERSION, readConsent, saveConsent, withdrawConsent } from "./consent";

function memory() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
}

describe("개인정보 동의 기억", () => {
  it("저장하면 읽을 수 있고, 철회하면 사라진다", () => {
    const s = memory();
    expect(readConsent(s)).toBeNull();
    saveConsent(s, true, new Date("2026-12-04T00:00:00Z"));
    expect(readConsent(s)).toEqual({ version: CONSENT_VERSION, agreedAt: "2026-12-04T00:00:00.000Z", guardian: true });
    withdrawConsent(s);
    expect(readConsent(s)).toBeNull();
  });
  it("버전이 다르거나 값이 깨졌으면 동의하지 않은 것", () => {
    const s = memory();
    s.setItem("kkoma-consent", JSON.stringify({ version: "old", agreedAt: "x" }));
    expect(readConsent(s)).toBeNull();
    s.setItem("kkoma-consent", "{깨짐");
    expect(readConsent(s)).toBeNull();
  });
  it("저장소가 없거나 막혀도 죽지 않는다", () => {
    expect(readConsent(null)).toBeNull();
    expect(() => saveConsent(null, false)).not.toThrow();
    const boom = () => {
      throw new Error("x");
    };
    const broken = { getItem: boom, setItem: boom, removeItem: boom };
    expect(readConsent(broken)).toBeNull();
    expect(() => saveConsent(broken, false)).not.toThrow();
    expect(() => withdrawConsent(broken)).not.toThrow();
  });
  it("필수 두 칸을 모두 체크해야 동의할 수 있다", () => {
    expect(canAgree({ collect: true, age: true })).toBe(true);
    expect(canAgree({ collect: true, age: false })).toBe(false);
    expect(canAgree({ collect: false, age: true })).toBe(false);
  });
});
