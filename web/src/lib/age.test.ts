import { describe, expect, it } from "vitest";
import { AGE_KEYS, AGE_TEXT, ageToCompanion, PLANNER_AGES, readAge, saveAge } from "./age";

function memoryStore(init: Record<string, string> = {}) {
  const data = { ...init };
  return { getItem: (k: string) => data[k] ?? null, setItem: (k: string, v: string) => void (data[k] = v), data };
}

const broken = {
  getItem: () => {
    throw new Error("막힘");
  },
  setItem: () => {
    throw new Error("막힘");
  },
};

describe("나이대 저장", () => {
  it("저장한 값을 다시 읽어요", () => {
    const store = memoryStore();
    saveAge(store, "lower");
    expect(readAge(store)).toBe("lower");
  });

  it("없거나 모르는 값이면 null (처음 한 번 묻기)", () => {
    expect(readAge(memoryStore())).toBeNull();
    expect(readAge(memoryStore({ "kkoma-age": "baby" }))).toBeNull();
    expect(readAge(null)).toBeNull();
  });

  it("저장소가 막혀도 던지지 않아요", () => {
    expect(readAge(broken)).toBeNull();
    expect(() => saveAge(broken, "upper")).not.toThrow();
  });
});

describe("플래너 companions 로 잇기", () => {
  it("유아 → 유치원생, 초등 저 · 고학년 → 초등학생, 없으면 null", () => {
    expect(ageToCompanion("preschool")).toBe("preschool");
    expect(ageToCompanion("lower")).toBe("elementary");
    expect(ageToCompanion("upper")).toBe("elementary");
    expect(ageToCompanion(null)).toBeNull();
  });

  it("플래너 칩은 머리말 세 나이대 + 중고등학생, 0~3세는 없어요", () => {
    expect(PLANNER_AGES).toEqual(["preschool", "lower", "upper", "teen"]);
    expect(ageToCompanion("teen")).toBe("teen");
  });
});

describe("네 언어 글", () => {
  it("모든 언어에 세 나이대 이름 · 범위가 있어요", () => {
    for (const t of Object.values(AGE_TEXT)) {
      for (const k of AGE_KEYS) expect(t.label[k] && t.range[k]).toBeTruthy();
      expect(t.dialogTitle && t.later && t.note && t.button).toBeTruthy();
    }
  });
});
