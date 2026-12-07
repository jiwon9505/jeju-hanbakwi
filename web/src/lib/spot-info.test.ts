import { describe, expect, it } from "vitest";
import type { CoastSpot } from "./coast-spots";
import { imageKindFor, koreanDate, SPOT_INFO_TEXT, sourceLabel, spotInfoFor, stayLabel, verifyLabel } from "./spot-info";

function spot(over: Partial<CoastSpot>): CoastSpot {
  return {
    id: "C006", name: "성산일출봉", kind: "sight", region: "east", area: "서귀포시", lat: 33.4, lng: 126.9,
    overview: "", kid_tip: "", image_url: "/coast/C006.svg", image_credit: "직접 그린 그림", image_license: "CC0",
    image_source_url: "/coast/C006.svg", official_url: "https://www.visitjeju.net/a",
    address: null, stay_minutes: 60, explore_points: ["바다 위로 솟은 분화구", " 일출 "], image_kind: "illustration",
    info_source: null, info_checked_at: null, hours: null, fee: null, closed_days: null, info_status: "검증 필요",
    updated_at: "2026-12-06T16:30:00+00:00",
    ...over,
  };
}

describe("spotInfoFor", () => {
  it("확인 안 된 명소: 주소 · 운영시간 · 요금이 검증 필요, 공식 링크, 탐험 포인트는 다듬어서", () => {
    const v = spotInfoFor("성산일출봉", [spot({})])!;
    expect(v.verified).toBe(false);
    expect(v.missing).toEqual(["address", "hours", "fee"]);
    expect(v.points).toEqual(["바다 위로 솟은 분화구", "일출"]);
    expect(v.alwaysOpen).toBe(false);
    expect(v.facts).toEqual([]);
    expect(v.officialUrl).toBe("https://www.visitjeju.net/a");
  });

  it("해변 · 포구는 운영시간 · 요금을 묻지 않고 '상시 개방'으로", () => {
    const v = spotInfoFor("모슬포항", [spot({ name: "모슬포항", kind: "port" })])!;
    expect(v.alwaysOpen).toBe(true);
    expect(v.missing).toEqual(["address"]);
  });

  it("확인된 명소: 주소 · 운영 정보 값만, 검증 필요 없음", () => {
    const v = spotInfoFor("성산일출봉", [
      spot({ address: "서귀포시 성산읍", hours: "07:00~20:00", fee: " ", info_status: "확인됨", info_source: "TourAPI", info_checked_at: "2026-12-07" }),
    ])!;
    expect(v.address).toBe("서귀포시 성산읍");
    expect(v.facts).toEqual([{ key: "hours", value: "07:00~20:00" }]);
    expect(v.missing).toEqual([]);
    expect(verifyLabel(v, "ko")).toBeNull();
  });

  it("옛 서버(새 칸 없음)나 이상한 링크도 죽지 않아요", () => {
    const old = spot({});
    for (const k of ["address", "stay_minutes", "explore_points", "image_kind", "info_status", "updated_at"] as const) delete old[k];
    const v = spotInfoFor("성산일출봉", [{ ...old, official_url: "javascript:alert(1)" }])!;
    expect(v.points).toEqual([]);
    expect(v.stayMinutes).toBeNull();
    expect(v.verified).toBe(false);
    expect(v.officialUrl).toBeNull();
    expect(v.updatedOn).toBeNull();
  });

  it("서버 자료에 없는 명소는 null", () => {
    expect(spotInfoFor("없는 곳", [spot({})])).toBeNull();
    expect(spotInfoFor("성산일출봉", [])).toBeNull();
  });
});

describe("글 만들기", () => {
  it("추천 시간은 늘 '추천'을 붙여요", () => {
    expect(stayLabel(90, "ko")).toBe("추천 1시간 30분");
    expect(stayLabel(60, "en")).toBe("Suggested 1 h");
    expect(stayLabel(40, "ja")).toBe("おすすめ 40分");
    expect(stayLabel(120, "zh")).toBe("建議 2小時");
    expect(stayLabel(null, "ko")).toBeNull();
  });

  it("검증 필요 줄", () => {
    const v = spotInfoFor("성산일출봉", [spot({})])!;
    expect(verifyLabel(v, "ko")).toBe("검증 필요 · 주소 · 운영시간 · 요금");
    expect(verifyLabel(v, "en")).toBe("Needs checking · Address · Hours · Fee");
  });

  it("출처 줄: 공공 자료면 출처 · 확인한 날, 아니면 직접 정리한 글 · 자료 갱신(한국 날짜)", () => {
    const own = spotInfoFor("성산일출봉", [spot({})])!;
    expect(sourceLabel(own, "ko")).toBe("출처: 직접 정리한 소개 글 · 자료 갱신: 2026-12-07");
    const checked = spotInfoFor("성산일출봉", [spot({ info_source: "TourAPI", info_checked_at: "2026-12-07" })])!;
    expect(sourceLabel(checked, "ja")).toBe("出典: TourAPI · 確認日: 2026-12-07");
  });

  it("한국 날짜: UTC 저녁은 한국 다음 날, 이상한 값은 null", () => {
    expect(koreanDate("2026-12-06T16:30:00+00:00")).toBe("2026-12-07");
    expect(koreanDate("nope")).toBeNull();
    expect(koreanDate(null)).toBeNull();
  });

  it("네 언어 모두 같은 글 칸이 있어요", () => {
    const keys = Object.keys(SPOT_INFO_TEXT.ko).sort();
    for (const lang of ["en", "ja", "zh"] as const) expect(Object.keys(SPOT_INFO_TEXT[lang]).sort()).toEqual(keys);
  });
});

describe("imageKindFor", () => {
  it("AI 이미지를 대신 보여 주면 ai, 아니면 서버 칸, 없으면 출처 글로 짐작", () => {
    expect(imageKindFor("성산일출봉", [spot({})], true)).toBe("ai");
    expect(imageKindFor("성산일출봉", [spot({ image_kind: "photo" })], false)).toBe("photo");
    expect(imageKindFor("성산일출봉", [spot({ image_kind: null })], false)).toBe("illustration");
    expect(imageKindFor("성산일출봉", [spot({ image_kind: null, image_credit: "찍은 사람" })], false)).toBeNull();
    expect(imageKindFor("없는 곳", [], false)).toBeNull();
  });
});
