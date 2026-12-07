import { describe, expect, it } from "vitest";
import { hiddenNote, hidesWaterMissions, MISSION_TEXT, missionsForSpot, spotIdFor, type Mission } from "./missions";
import type { CoastSpot } from "./coast-spots";

const mission = (id: string, spot_id: string, near_water: boolean): Mission => ({
  id, spot_id, age: "lower", type: "observe", prompt: id, hint: null, answer: null, near_water,
});

const ALL = [mission("C001-lower-1", "C001", false), mission("C001-lower-2", "C001", true), mission("C004-lower-1", "C004", true)];

describe("명소 미션 고르기", () => {
  it("초록 · 노랑이면 그 명소 미션을 모두 보여 줘요", () => {
    for (const level of ["green", "yellow"] as const) {
      expect(missionsForSpot(ALL, "C001", level)).toEqual({ shown: ALL.slice(0, 2), hidden: 0 });
    }
  });

  it("빨강 · 정보 없음이면 물가 미션을 숨기고 숨긴 수를 알려요", () => {
    for (const level of ["red", "unknown"] as const) {
      expect(hidesWaterMissions(level)).toBe(true);
      expect(missionsForSpot(ALL, "C001", level)).toEqual({ shown: [ALL[0]], hidden: 1 });
    }
  });

  it("명소 id 가 없으면(서버 꺼짐) 빈 목록", () => {
    expect(missionsForSpot(ALL, null, "green")).toEqual({ shown: [], hidden: 0 });
  });
});

describe("숨긴 까닭 한 줄", () => {
  it("숨긴 것이 없으면 null, 빨강과 정보 없음은 다른 글", () => {
    expect(hiddenNote(0, "red", "ko")).toBeNull();
    expect(hiddenNote(2, "red", "ko")).toContain("빨강");
    expect(hiddenNote(2, "unknown", "ko")).toContain("못 불러와서");
    expect(hiddenNote(1, "red", "en")).toContain("1");
  });
});

describe("서버 명소 id 찾기", () => {
  it("한국어 이름으로 찾고, 없으면 null", () => {
    const list = [{ id: "C005", name: "우도" }] as CoastSpot[];
    expect(spotIdFor("우도", list)).toBe("C005");
    expect(spotIdFor("마라도", list)).toBeNull();
    expect(spotIdFor("우도", [])).toBeNull();
  });
});

describe("네 언어 글", () => {
  it("모든 언어에 종류 네 개 · 상태 글이 있어요", () => {
    for (const t of Object.values(MISSION_TEXT)) {
      expect(Object.keys(t.type).sort()).toEqual(["find", "observe", "photo", "quiz"]);
      expect(t.loading && t.empty && t.error && t.pickAge && t.title).toBeTruthy();
    }
  });
});
