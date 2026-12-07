import { describe, expect, it } from "vitest";
import {
  adminSpotsQuery,
  adminUsersQuery,
  createBody,
  emptySpotForm,
  extractApiError,
  patchBody,
  spotToForm,
  toggleTheme,
  validateSpotForm,
  type AdminSpot,
} from "./admin";
import { readTokenFromHash } from "./auth";

const SAMPLE_SPOT: AdminSpot = {
  id: 1,
  title: "성산일출봉",
  category: "관광지",
  area: "동부",
  address: "제주특별자치도 서귀포시 성산읍",
  lat: 33.4581,
  lng: 126.9426,
  image_url: null,
  image_credit: null,
  image_source_url: null,
  overview: "소개",
  one_liner: "바다 위로 솟은 분화구",
  theme_tags: ["바다", "오름"],
  indoor: false,
  hidden: false,
  source: "sample",
};

describe("validateSpotForm", () => {
  it("빈 제목 · 미선택 필수 칸 · 제주 밖 좌표에는 안내 문구를 돌려준다", () => {
    const base = { ...emptySpotForm(), title: "테스트", category: "관광지", area: "동부" };
    expect(validateSpotForm({ ...base, title: "   " })).toContain("이름");
    expect(validateSpotForm({ ...base, category: "" })).toContain("분류");
    expect(validateSpotForm({ ...base, area: "" })).toContain("지역");
    expect(validateSpotForm({ ...base, lat: "37.55" })).toContain("위도");
    expect(validateSpotForm({ ...base, lng: "129.1" })).toContain("경도");
    expect(validateSpotForm({ ...base, lat: "글자" })).toContain("위도");
    expect(validateSpotForm({ ...base, image_url: "http://example.com/a.jpg" })).toContain("https://");
  });

  it("올바른 값(제주 범위 좌표 포함)이면 null 을 돌려준다", () => {
    const valid = { ...emptySpotForm(), title: "김녕해변", category: "관광지", area: "동부", lat: "33.55", lng: "126.75" };
    expect(validateSpotForm(valid)).toBeNull();
  });
});

describe("createBody & patchBody & toggleTheme", () => {
  it("createBody 는 빈 선택 칸을 빼고 숫자 좌표를 넣는다", () => {
    const values = { ...emptySpotForm(), title: "  새 오름 ", category: "관광지", area: "동부", lat: "33.4", lng: "126.8" };
    const body = createBody(values);
    expect(body.title).toBe("새 오름");
    expect(body.lat).toBe(33.4);
    expect(body.lng).toBe(126.8);
    expect("image_url" in body).toBe(false);
  });

  it("patchBody 는 실제로 바뀐 칸만 담는다", () => {
    const form = spotToForm(SAMPLE_SPOT);
    expect(patchBody(SAMPLE_SPOT, form)).toEqual({});

    const edited = { ...form, one_liner: "새 소개", indoor: true };
    expect(patchBody(SAMPLE_SPOT, edited)).toEqual({ one_liner: "새 소개", indoor: true });
  });

  it("toggleTheme 은 최대 5개까지만 추가한다", () => {
    expect(toggleTheme(["바다", "오름"], "바다")).toEqual(["오름"]);
    expect(toggleTheme(["1", "2", "3", "4", "5"], "6")).toEqual(["1", "2", "3", "4", "5"]);
  });
});

describe("쿼리 · 오류 파싱 · 토큰 해시", () => {
  it("관리자 목록 쿼리 문자열을 올바르게 만든다", () => {
    expect(adminUsersQuery({ q: "jeju", size: 20 })).toBe("?q=jeju&size=20");
    expect(adminSpotsQuery({ q: "폭포", hidden: "true", cursor: 10, size: 5 })).toBe(
      "?q=%ED%8F%AD%ED%8F%AC&hidden=true&cursor=10&size=5",
    );
  });

  it("FastAPI 오류 응답에서 한국어 안내 문구를 뽑는다", () => {
    expect(extractApiError(400, { detail: "자기 자신은 정지할 수 없습니다." })).toBe("자기 자신은 정지할 수 없습니다.");
    expect(extractApiError(422, { detail: [{ loc: ["body", "lat"], msg: "bad" }] })).toContain("위도");
    expect(extractApiError(403, null)).toContain("관리자 권한");
  });

  it("OAuth URL 해시에서 access_token 을 추출한다", () => {
    expect(readTokenFromHash("#access_token=abc.def&token_type=bearer")).toBe("abc.def");
    expect(readTokenFromHash("")).toBeNull();
  });
});
