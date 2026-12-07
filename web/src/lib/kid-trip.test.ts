import { describe, expect, it } from "vitest";
import { answerNotes, buildTripRequest, COMPANIONS, directionsUrl, hasRainyCourse, knownNotes, lunchText, spotName, travelText, tripDate, type KidTripDay } from "./kid-trip";
import { PLAN_TEXT, withN } from "./planner-i18n";
import { REF_LINKS } from "./explorer-data";

describe("바당이 플래너 계산", () => {
  it("요청 만들기: 글 다듬기 · 날 1~3 · 틀린 날짜는 빼기", () => {
    expect(buildTripRequest({ message: "  협재 가요  ", days: 2, companions: "preschool", date: "2027-07-20" })).toEqual({
      message: "협재 가요", days: 2, companions: "preschool", start_date: "2027-07-20", rainy: false,
    });
    expect(buildTripRequest({ message: "가".repeat(400), days: 9, companions: null, date: "" })).toMatchObject({ days: 3, start_date: null });
    expect(buildTripRequest({ message: "가".repeat(400), days: 0, companions: null, date: "내일" }).message).toHaveLength(300);
    expect(buildTripRequest({ message: "", days: 0, companions: null, date: "" }).days).toBe(1);
    // 나이대(유치원생부터 학생까지)를 고르면 그 값 그대로 서버에 보내요. 0~3세(baby)는 화면에서 뺐어요
    expect(buildTripRequest({ message: "", days: 2, companions: "teen", date: "" }).companions).toBe("teen");
    expect(COMPANIONS).toEqual(["preschool", "elementary", "teen"]);
  });

  it("명소 이름은 고른 언어로, 모르는 이름은 그대로", () => {
    expect(spotName("협재해수욕장", "west", "ko")).toBe("협재해수욕장");
    expect(spotName("협재해수욕장", "west", "en")).not.toMatch(/[가-힣]/);
    expect(spotName("우도", "east", "ja")).not.toMatch(/[가-힣]/);
    expect(spotName("없는곳", "east", "en")).toBe("없는곳");
  });

  it("서버가 보낸 22곳 이름을 화면이 모두 알아요(영어로 바꿨을 때 한글이 남지 않게)", () => {
    const names: [string, "north" | "east" | "south" | "west"][] = [
      ["이호테우해수욕장", "north"], ["용두암", "north"], ["함덕해수욕장", "north"], ["도두봉", "north"],
      ["월정리해변", "east"], ["우도", "east"], ["성산일출봉", "east"], ["섭지코지", "east"], ["표선해수욕장", "east"],
      ["용머리해안", "south"], ["중문색달해수욕장", "south"], ["대포 주상절리대", "south"], ["외돌개", "south"], ["정방폭포", "south"], ["쇠소깍", "south"],
      ["한담해안산책로", "west"], ["곽지해수욕장", "west"], ["협재해수욕장", "west"], ["모슬포항", "west"], ["송악산 둘레길", "west"], ["마라도", "west"], ["수월봉", "west"],
    ];
    for (const [ko, region] of names) expect(spotName(ko, region, "en"), ko).not.toMatch(/[가-힣]/);
  });

  it("아는 알림 코드만 남겨요", () => {
    expect(knownNotes(["boat", "new_code", "easy_walk"])).toEqual(["easy_walk", "boat"]);
  });

  it("날짜는 하루 밀리지 않게", () => {
    expect(tripDate("2027-07-20", "ko")).toContain("20");
    expect(tripDate("2027-07-20", "en")).toMatch(/Jul 20/);
    expect(tripDate(null, "ko")).toBeNull();
    expect(tripDate("내일", "ko")).toBeNull();
  });

  it("네 언어 문구가 모두 있고, 한국어 밖에는 한글이 없어요", () => {
    for (const lang of ["en", "ja", "zh"] as const) {
      const flat = JSON.stringify(PLAN_TEXT[lang]);
      expect(flat, lang).not.toMatch(/[가-힣]/);
    }
    expect(Object.keys(PLAN_TEXT.en)).toEqual(Object.keys(PLAN_TEXT.ko));
    expect(withN(PLAN_TEXT.ko.dayN, 3)).toBe("3일");
  });

  it("참고자료(트윈쉽스 R1)를 따라요: 공식 링크 주소 · 결항은 추측 대신 링크 · 학습용 표시", () => {
    expect(REF_LINKS.ferryStatus).toContain("komsa.or.kr");
    expect(REF_LINKS.seaWeather).toContain("weather.go.kr/w/ocean");
    expect(PLAN_TEXT.ko.notes.boat).toContain("공식 링크");
    expect(PLAN_TEXT.ko.learning).toContain("학습용 결과물(공식 안내 아님)");
    expect(PLAN_TEXT.ko.safeWater).toContain("119");
    expect(PLAN_TEXT.ko.safeVillage).toContain("마을어장");
    // 3.7 마을어장 문구는 해루질 문장까지, 2절 챗봇 규칙(보기만 · 현장 안내와 전문가 확인이 우선)
    expect(PLAN_TEXT.ko.safeVillage).toContain("해루질은 시간 · 장소 제한이 있을 수 있으니 제주도 안내를 확인하세요");
    expect(PLAN_TEXT.ko.safeVillage).toContain("보기만");
    expect(PLAN_TEXT.ko.safeHealth).toContain("현장 안내와 전문가 확인이 우선");
  });
});

describe("answerNotes — 참고자료(R1) 챗봇 3줄 답", () => {
  it("답 표시만 정해진 순서로 고르고, 모르는 값 · 일정 알림은 빼요", () => {
    expect(answerNotes(["look_only", "easy_walk", "ask_official", "new_code"])).toEqual(["ask_official", "look_only"]);
    expect(answerNotes([])).toEqual([]);
  });
  it("네 언어 모두 답 문구가 있고, 운항 답은 추측하지 않는다고 말해요", () => {
    for (const lang of ["ko", "en", "ja", "zh"] as const) {
      for (const n of ["ask_official", "safety_first", "look_only"] as const) expect(PLAN_TEXT[lang].notes[n].length).toBeGreaterThan(10);
    }
    expect(PLAN_TEXT.ko.notes.ask_official).toContain("추측");
    expect(PLAN_TEXT.ko.notes.look_only).toContain("보기만");
  });
});

describe("플래너 보강(P2-2) — 이동 어림 · 점심 · 비 오는 날 · 알림", () => {
  it("비 오는 날 단추를 누르면 요청에 rainy: true", () => {
    expect(buildTripRequest({ message: "", days: 1, companions: null, date: "", rainy: true }).rainy).toBe(true);
    expect(buildTripRequest({ message: "", days: 1, companions: null, date: "" }).rainy).toBe(false);
  });

  it("이동 어림 글: '약 N분 (어림)', 값이 없거나 이상하면 null", () => {
    const t = { km: 9.1, road_km: 12.7, minutes: 20, approx: true as const };
    expect(travelText(t, PLAN_TEXT.ko.travel)).toBe("약 20분 (어림)");
    expect(travelText(t, PLAN_TEXT.en.travel)).toBe("about 20 min (estimate)");
    expect(travelText(null, PLAN_TEXT.ko.travel)).toBeNull();
    expect(travelText(undefined, PLAN_TEXT.ko.travel)).toBeNull();
    expect(travelText({ minutes: Number.NaN }, PLAN_TEXT.ko.travel)).toBeNull();
    expect(travelText({ minutes: 0 }, PLAN_TEXT.ko.travel)).toBeNull();
  });

  it("길찾기 링크는 구글 지도 자동차 길찾기, 이름은 주소에 맞게 바꿔요", () => {
    const url = directionsUrl("섭지코지", "월정리해변");
    expect(url.startsWith("https://www.google.com/maps/dir/?api=1&")).toBe(true);
    expect(url).toContain(`origin=${encodeURIComponent("제주 섭지코지")}`);
    expect(url).toContain(`destination=${encodeURIComponent("제주 월정리해변")}`);
    expect(url).toContain("travelmode=driving");
  });

  it("점심 식당: 한국어는 서버 글 그대로, 다른 언어는 허니팁 목록의 뜻 · 동네로, 모르면 한국어", () => {
    const f = { name: "섭지해녀의집", dish: "전복죽", query: "섭지해녀의집 성산", area: "서귀포 성산읍 · 섭지코지", match: "town" as const };
    expect(lunchText(f, "ko")).toEqual({ dish: "전복죽", area: "서귀포 성산읍 · 섭지코지" });
    expect(lunchText(f, "en")).toEqual({ dish: "Abalone porridge", area: "Seongsan, Seogwipo (Seopjikoji)" });
    expect(lunchText({ ...f, name: "모르는집", dish: "모르는밥" }, "ja")).toEqual({ dish: "모르는밥", area: "서귀포 성산읍 · 섭지코지" });
  });

  it("비 오는 날 코스: 서버가 목록(빈 것 포함)을 줬을 때만, null · 없음은 맑은 날", () => {
    const day: KidTripDay = { day: 1, date: null, region: "east", items: [] };
    expect(hasRainyCourse(day)).toBe(false);
    expect(hasRainyCourse({ ...day, rainy_course: null })).toBe(false);
    expect(hasRainyCourse({ ...day, rainy_course: [] })).toBe(true);
  });

  it("새 알림(쉬는 시간 · 바다 빨강 · 정보 없음 · 실내 없음)은 바다 신호가 맨 앞, 네 언어 모두 글이 있어요", () => {
    expect(knownNotes(["easy_walk", "rest", "sea_unknown", "no_indoor", "sea_red"])).toEqual(["sea_red", "sea_unknown", "rest", "easy_walk", "no_indoor"]);
    for (const lang of ["ko", "en", "ja", "zh"] as const) {
      const p = PLAN_TEXT[lang];
      for (const n of ["rest", "sea_red", "sea_unknown", "no_indoor"] as const) expect(p.notes[n].length).toBeGreaterThan(10);
      for (const k of ["rainy", "directions", "lunchTitle", "lunchTown", "lunchRegion", "rainyTitle", "rainyNone"] as const) expect(p[k].length).toBeGreaterThan(1);
      expect(p.travel).toContain("{n}");
    }
    // 정보 없음은 '안전'으로 넘겨짚지 않는다고 말하고, 이동은 어림이라고 말해요
    expect(PLAN_TEXT.ko.notes.sea_unknown).toContain("안전하다는 뜻이 아니니");
    expect(PLAN_TEXT.ko.travel).toContain("어림");
  });
});
