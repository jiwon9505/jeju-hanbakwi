import { describe, expect, it } from "vitest";
import { attachPhoto, detachAllPhotos, detachPhoto, fitSize, photoEntries, PHOTO_TEXT, reconcilePhotos } from "./photo-log";
import { EMPTY_PROGRESS, readProgress, saveProgress, spotProgress, stampMission, type Progress, type Stamp } from "./progress";

const A: Stamp = { spot: "s1", region: "east", name: "성산" };
const B: Stamp = { spot: "s2", region: "west", name: "협재" };

function memoryStore() {
  const data: Record<string, string> = {};
  return { getItem: (k: string) => data[k] ?? null, setItem: (k: string, v: string) => void (data[k] = v) };
}

describe("fitSize — 긴 변 1024px 로 줄이기", () => {
  it("가로 사진은 가로를 1024 로, 비율 유지", () => {
    expect(fitSize(4032, 3024)).toEqual({ width: 1024, height: 768 });
  });
  it("세로 사진은 세로를 1024 로", () => {
    expect(fitSize(3000, 4000)).toEqual({ width: 768, height: 1024 });
  });
  it("작은 사진은 키우지 않아요", () => {
    expect(fitSize(640, 480)).toEqual({ width: 640, height: 480 });
  });
  it("아주 길쭉해도 1px 아래로 내려가지 않아요", () => {
    expect(fitSize(100000, 10)).toEqual({ width: 1024, height: 1 });
  });
  it("크기가 0 이거나 이상하면 0×0", () => {
    expect(fitSize(0, 100)).toEqual({ width: 0, height: 0 });
    expect(fitSize(Number.NaN, 100)).toEqual({ width: 0, height: 0 });
  });
});

describe("attachPhoto / detachPhoto — 스탬프에 사진 붙이기", () => {
  it("스탬프가 없으면 사진과 함께 스탬프도 찍혀요", () => {
    const p = attachPhoto(EMPTY_PROGRESS, "m1", A, 100);
    expect(p.stamps.m1).toEqual({ ...A, photo: 100 });
    expect(EMPTY_PROGRESS.stamps).toEqual({}); // 원본은 그대로
  });
  it("이미 찍은 스탬프에는 사진 시각만 더해요(명소 정보는 처음 것 유지)", () => {
    const p = attachPhoto(stampMission(EMPTY_PROGRESS, "m1", A), "m1", { ...A, name: "다른 이름" }, 5);
    expect(p.stamps.m1).toEqual({ ...A, photo: 5 });
  });
  it("다시 찍으면 시각이 바뀌어요", () => {
    const p = attachPhoto(attachPhoto(EMPTY_PROGRESS, "m1", A, 1), "m1", A, 2);
    expect(p.stamps.m1.photo).toBe(2);
  });
  it("사진을 떼도 스탬프는 남아 배지 계산이 그대로예요", () => {
    const p = attachPhoto(stampMission(EMPTY_PROGRESS, "m2", A), "m1", A, 1);
    const q = detachPhoto(p, "m1");
    expect(q.stamps.m1).toEqual(A);
    expect("photo" in q.stamps.m1).toBe(false);
    expect(spotProgress(q)).toEqual(spotProgress(p));
  });
  it("사진이 없거나 스탬프가 없으면 같은 객체", () => {
    const p = stampMission(EMPTY_PROGRESS, "m1", A);
    expect(detachPhoto(p, "m1")).toBe(p);
    expect(detachPhoto(p, "없음")).toBe(p);
  });
  it("모두 떼기: 사진만 떼고 스탬프 · 낱말은 남겨요", () => {
    let p: Progress = { ...EMPTY_PROGRESS, words: ["바당"] };
    p = attachPhoto(p, "m1", A, 1);
    p = attachPhoto(p, "m2", B, 2);
    p = stampMission(p, "m3", B);
    const q = detachAllPhotos(p);
    expect(photoEntries(q)).toEqual([]);
    expect(Object.keys(q.stamps).sort()).toEqual(["m1", "m2", "m3"]);
    expect(q.words).toEqual(["바당"]);
    expect(detachAllPhotos(q)).toBe(q);
  });
});

describe("photoEntries — 수첩 사진 목록", () => {
  it("사진이 붙은 스탬프만, 최근 것부터", () => {
    let p = stampMission(EMPTY_PROGRESS, "m0", A);
    p = attachPhoto(p, "m1", A, 10);
    p = attachPhoto(p, "m2", B, 30);
    p = attachPhoto(p, "m3", A, 20);
    expect(photoEntries(p).map((e) => e.missionId)).toEqual(["m2", "m3", "m1"]);
    expect(photoEntries(p)[0]).toEqual({ missionId: "m2", spot: "s2", name: "협재", savedAt: 30 });
  });
  it("빈 수첩은 빈 목록", () => {
    expect(photoEntries(EMPTY_PROGRESS)).toEqual([]);
  });
});

describe("reconcilePhotos — 수첩 표시와 기기 사진 맞추기", () => {
  it("저장소에서 사라진 사진 · 수첩에 없는 사진을 찾아요", () => {
    let p = attachPhoto(EMPTY_PROGRESS, "m1", A, 1);
    p = attachPhoto(p, "m2", B, 2);
    expect(reconcilePhotos(p, ["m2", "m9"])).toEqual({ missing: ["m1"], orphans: ["m9"] });
  });
  it("맞으면 둘 다 비어요", () => {
    const p = attachPhoto(EMPTY_PROGRESS, "m1", A, 1);
    expect(reconcilePhotos(p, ["m1"])).toEqual({ missing: [], orphans: [] });
  });
});

describe("저장 · 읽기 — 사진 표시도 기기에 남아요", () => {
  it("photo 시각을 저장하고 다시 읽어요", () => {
    const s = memoryStore();
    saveProgress(s, attachPhoto(EMPTY_PROGRESS, "m1", A, 123));
    expect(readProgress(s).stamps.m1).toEqual({ ...A, photo: 123 });
  });
  it("깨진 photo 값은 버리고 스탬프는 살려요", () => {
    const s = memoryStore();
    s.setItem("kkoma-progress", JSON.stringify({ stamps: { m1: { ...A, photo: "어제" } } }));
    expect(readProgress(s).stamps.m1).toEqual(A);
  });
});

describe("PHOTO_TEXT — 네 언어", () => {
  it("네 언어 모두 같은 칸을 채우고, 두 안내가 들어 있어요", () => {
    const keys = Object.keys(PHOTO_TEXT.ko).sort();
    for (const lang of ["en", "ja", "zh"] as const) expect(Object.keys(PHOTO_TEXT[lang]).sort()).toEqual(keys);
    expect(PHOTO_TEXT.ko.noFace).toBe("얼굴이 나오지 않게 찍어요");
    expect(PHOTO_TEXT.ko.deviceOnly).toBe("사진은 이 기기에만 저장돼요 (서버로 보내지 않아요)");
    expect(PHOTO_TEXT.en.removeAllAsk(1)).toContain("1 photo?");
    expect(PHOTO_TEXT.ko.count(3)).toBe("사진 3장");
  });
});
