import { describe, expect, it } from "vitest";
import {
  adminCoastSpotsQuery,
  coastSpotToForm,
  createCoastBody,
  emptyCoastForm,
  patchCoastBody,
  validateCoastForm,
  type AdminCoastSpot,
} from "./adminCoast";

const SAMPLE_COAST: AdminCoastSpot = {
  id: "C001",
  name: "이호테우해수욕장",
  kind: "beach",
  region: "north",
  area: "제주시 이호일동",
  lat: 33.4979,
  lng: 126.453,
  overview: "말 모양 등대가 있는 해변",
  kid_tip: "파도 높은 날에는 방파제에 가지 않아요.",
  image_url: "/coast/C001.svg",
  image_credit: "직접 그린 그림",
  image_license: "CC0",
  image_source_url: "/coast/C001.svg",
  caution: "방파제 위 파도 주의",
  official_url: "https://www.visitjeju.net/",
  hidden: false,
};

describe("validateCoastForm", () => {
  it("빈 이름 · 미선택 권역/종류 · 제주 밖 좌표 · 잘못된 공식 링크에는 안내 문구를 돌려준다", () => {
    const base = { ...emptyCoastForm(), name: "김녕", region: "east", kind: "beach" };
    expect(validateCoastForm({ ...base, name: "  " })).toContain("이름");
    expect(validateCoastForm({ ...base, region: "" })).toContain("권역");
    expect(validateCoastForm({ ...base, kind: "" })).toContain("종류");
    expect(validateCoastForm({ ...base, lat: "37.55" })).toContain("위도");
    expect(validateCoastForm({ ...base, lng: "129.0" })).toContain("경도");
    expect(validateCoastForm({ ...base, official_url: "http://example.com" })).toContain("https://");
  });

  it("올바른 값이면 null 을 돌려준다", () => {
    const ok = {
      ...emptyCoastForm(),
      name: "김녕해수욕장",
      region: "east",
      kind: "beach",
      lat: "33.557",
      lng: "126.759",
      official_url: "https://www.visitjeju.net/",
    };
    expect(validateCoastForm(ok)).toBeNull();
  });
});

describe("createCoastBody · patchCoastBody · adminCoastSpotsQuery", () => {
  it("createCoastBody 는 빈 선택 칸을 빼고 숫자 좌표를 변환한다", () => {
    const body = createCoastBody({
      ...emptyCoastForm(),
      name: "  김녕해수욕장 ",
      region: "east",
      kind: "beach",
      lat: "33.55",
      lng: "126.75",
    });
    expect(body.name).toBe("김녕해수욕장");
    expect(body.lat).toBe(33.55);
    expect("caution" in body).toBe(false);
  });

  it("patchCoastBody 는 바뀐 칸만 담고, caution · official_url 을 비우면 빈 글자로 보낸다", () => {
    const form = coastSpotToForm(SAMPLE_COAST);
    expect(patchCoastBody(SAMPLE_COAST, form)).toEqual({});

    const edited = { ...form, kid_tip: "바꾼 팁", caution: "", official_url: "" };
    expect(patchCoastBody(SAMPLE_COAST, edited)).toEqual({
      kid_tip: "바꾼 팁",
      caution: "",
      official_url: "",
    });
  });

  it("문자 커서(C005)와 검색 · 필터 쿼리를 올바르게 만든다", () => {
    expect(adminCoastSpotsQuery({ q: "해변", region: "east", hidden: "false", cursor: "C005", size: 5 })).toBe(
      "?q=%ED%95%B4%EB%B3%80&region=east&hidden=false&cursor=C005&size=5",
    );
  });
});
