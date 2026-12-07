import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchCoastSpots } from "./api";
import { aiPhotoFor, googleMapsUrlFor, mergeCoastSpots, photoFor, projectJejuPoint, referenceFor, type CoastSpot } from "./coast-spots";

function spot(over: Partial<CoastSpot>): CoastSpot {
  return {
    id: "C001", name: "용두암", kind: "sight", region: "north", area: "제주시", lat: 33.5, lng: 126.5,
    overview: "", kid_tip: "", image_url: null, image_credit: null, image_license: null, image_source_url: null,
    ...over,
  };
}

const withPhoto = spot({
  image_url: "https://upload.wikimedia.org/a.jpg", image_credit: "찍은 사람",
  image_license: "퍼블릭 도메인", image_source_url: "https://commons.wikimedia.org/wiki/File:a.jpg",
});

describe("aiPhotoFor", () => {
  it("표에 있는 명소는 번호로 만든 주소와 도구 이름을 돌려줘요", () => {
    expect(aiPhotoFor("용두암", [spot({})], { C001: "Google Gemini" })).toEqual({ url: "/real/coast/C001.jpg", tool: "Google Gemini" });
  });

  it("표에 없거나 도구 이름이 비었거나, 서버 자료가 없으면 null", () => {
    expect(aiPhotoFor("용두암", [spot({})], {})).toBeNull();
    expect(aiPhotoFor("용두암", [spot({})], { C001: "  " })).toBeNull();
    expect(aiPhotoFor("용두암", [], { C001: "Google Gemini" })).toBeNull();
  });
});

describe("photoFor", () => {
  it("사진이 있는 곳은 주소와 출처를 돌려줘요", () => {
    expect(photoFor("용두암", [withPhoto])).toEqual({
      url: "https://upload.wikimedia.org/a.jpg", credit: "찍은 사람",
      license: "퍼블릭 도메인", sourceUrl: "https://commons.wikimedia.org/wiki/File:a.jpg",
    });
  });

  it("사진이 없거나 모르는 곳, 아직 못 불러온 경우는 null", () => {
    expect(photoFor("용두암", [spot({})])).toBeNull();
    expect(photoFor("없는 곳", [withPhoto])).toBeNull();
    expect(photoFor("용두암", [])).toBeNull();
  });

  it("직접 그린 그림(웹의 상대 경로)도 그대로 돌려줘요", () => {
    const drawn = spot({
      image_url: "/coast/C001.svg", image_credit: "직접 그린 그림",
      image_license: "CC0", image_source_url: "/coast/C001.svg",
    });
    expect(photoFor("용두암", [drawn])).toEqual({
      url: "/coast/C001.svg", credit: "직접 그린 그림", license: "CC0", sourceUrl: "/coast/C001.svg",
    });
  });

  it("출처가 빠진 사진은 보여 주지 않아요", () => {
    expect(photoFor("용두암", [{ ...withPhoto, image_credit: null }])).toBeNull();
  });
});

describe("fetchCoastSpots", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("/coast-spots 를 불러 items 만 돌려줘요", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ items: [withPhoto], total: 1 })));
    vi.stubGlobal("fetch", fetchMock);
    expect(await fetchCoastSpots()).toEqual([withPhoto]);
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/coast-spots$/);
  });

  it("서버가 오류를 주면 던져요 (hook 이 오류 상태로 바꿉니다)", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 500 })));
    await expect(fetchCoastSpots()).rejects.toThrow("500");
  });
});

describe("화면의 해안 명소 ↔ 서버 DB 자료", () => {
  it("화면에 나오는 곳은 모두 DB 자료(supabase/coast_spots.json)에 있어 그림을 받을 수 있어요", async () => {
    // 화면 목록(explorer-data.ts)에만 있고 DB 에 없으면 그림이 비어 보입니다 (도두봉 · 수월봉이 그랬음)
    const { readFileSync } = await import("node:fs");
    const { SPOTS } = await import("./explorer-data");
    const db = JSON.parse(readFileSync(new URL("../../../supabase/coast_spots.json", import.meta.url), "utf-8")) as CoastSpot[];
    const dbNames = new Set(db.map((s) => s.name));
    const missing = Object.values(SPOTS).flat().map((s) => s.name.ko).filter((n) => !dbNames.has(n));
    expect(missing).toEqual([]);
  });
});

describe("referenceFor", () => {
  it("주의 · 공식 링크가 있으면 돌려줘요", () => {
    const s = spot({ caution: "방파제 위 파도 주의", official_url: "https://www.visitjeju.net/" });
    expect(referenceFor("용두암", [s])).toEqual({ caution: "방파제 위 파도 주의", url: "https://www.visitjeju.net/" });
  });

  it("참고자료에 없는 곳 · 옛 서버(칸 없음) · 못 불러온 경우는 null", () => {
    expect(referenceFor("용두암", [spot({ caution: null, official_url: null })])).toBeNull();
    expect(referenceFor("용두암", [spot({})])).toBeNull();
    expect(referenceFor("용두암", [])).toBeNull();
  });

  it("http(s) 가 아닌 링크는 버려요", () => {
    const s = spot({ caution: "주의", official_url: "javascript:alert(1)" });
    expect(referenceFor("용두암", [s])).toEqual({ caution: "주의", url: null });
  });
});

describe("AI_COAST_PHOTOS 파일", () => {
  it("표에 적은 명소마다 web/public/real/coast/번호.jpg 가 있다", async () => {
    const { existsSync } = await import("node:fs");
    const { AI_COAST_PHOTOS } = await import("./explorer-data");
    const ids = Object.keys(AI_COAST_PHOTOS);
    expect(ids).toHaveLength(22); // 동 · 서 · 남 · 북 22곳 모두
    for (const id of ids) expect(existsSync(`public/real/coast/${id}.jpg`)).toBe(true);
  });

  it("화면에서 흐리지 않게 사진 가로가 1000px 이상", async () => {
    const sharp = (await import("sharp")).default;
    const { AI_COAST_PHOTOS } = await import("./explorer-data");
    for (const id of Object.keys(AI_COAST_PHOTOS)) {
      const { width } = await sharp(`public/real/coast/${id}.jpg`).metadata();
      expect(width ?? 0).toBeGreaterThanOrEqual(1000);
    }
  });
});

describe("REAL_STORY_VIDEOS 파일", () => {
  it("실사 영상을 적은 이야기마다 public 에 mp4 가 있다 — 네 이야기 모두", async () => {
    const { existsSync } = await import("node:fs");
    const { REAL_STORY_VIDEOS } = await import("./explorer-data");
    expect(REAL_STORY_VIDEOS.bulteok).toBe("/haenyeo-video/bulteok.mp4");
    expect(REAL_STORY_VIDEOS.tewak).toBe("/haenyeo-video/tewak.mp4");
    expect(REAL_STORY_VIDEOS.gujaengi).toBe("/haenyeo-video/gujaengi.mp4");
    expect(REAL_STORY_VIDEOS.muljil).toBe("/haenyeo-video/muljil.mp4");
    for (const src of Object.values(REAL_STORY_VIDEOS)) expect(existsSync(`public${src}`)).toBe(true);
  });
});

describe("참고자료 기준 문구", () => {
  it("물때 공식 링크는 바다누리, 플로깅 지원은 특정 연도 대신 공식 공고 확인으로", async () => {
    const { REF_LINKS, OFFICIAL_LINKS } = await import("./explorer-data");
    const { UI_TEXT } = await import("./explorer-i18n");
    expect(REF_LINKS.tide).toContain("khoa.go.kr");
    expect(OFFICIAL_LINKS.find((l) => l.id === "khoa")?.href).toBe(REF_LINKS.tide);
    for (const t of Object.values(UI_TEXT)) {
      expect(t.plogJejuD).not.toMatch(/20\d\d/);
      expect(t.aiUse.length).toBeGreaterThan(0);
    }
  });
});

describe("mergeCoastSpots · googleMapsUrlFor · projectJejuPoint", () => {
  it("서버가 ok 이면 관리자에서 숨긴 곳은 빠지고, 수정 · 새로 추가한 해안 명소가 바로 반영된다", async () => {
    const { SPOTS } = await import("./explorer-data");
    const dbSpots: CoastSpot[] = [
      // 기존 동쪽 명소 중 월정리해변만 남기고 우도 등은 숨김 처리된 상태라고 가정
      spot({ id: "C004", name: "월정리해변", kind: "beach", region: "east", area: "제주시 구좌읍", overview: "관리자가 고친 소개", kid_tip: "차 조심해요" }),
      // 관리자가 새로 추가한 동쪽 포구
      spot({ id: "C099", name: "새포구", kind: "port", region: "east", area: "제주시 구좌읍", lat: 33.55, lng: 126.75, overview: "새로 넣은 포구", kid_tip: "방파제 주의" }),
    ];

    const allEast = mergeCoastSpots(SPOTS, dbSpots, "ok", "east", "");
    expect(allEast.map((s) => s.name.ko)).toEqual(["월정리해변", "새포구"]);
    expect(allEast[0].overview.ko).toBe("관리자가 고친 소개");
    expect(allEast[0].kidTip).toBe("차 조심해요");
    expect(allEast[1].x).toBeGreaterThanOrEqual(20);

    // 종류 필터(port) 적용
    const portsOnly = mergeCoastSpots(SPOTS, dbSpots, "ok", "east", "port");
    expect(portsOnly.map((s) => s.name.ko)).toEqual(["새포구"]);
  });

  it("서버가 꺼져 있으면(error) 정적 자료로 안전하게 보여 주고 종류 필터도 동작한다", async () => {
    const { SPOTS } = await import("./explorer-data");
    const eastPorts = mergeCoastSpots(SPOTS, [], "error", "east", "port");
    expect(eastPorts.map((s) => s.name.ko)).toEqual(["김녕항"]);
  });

  it("구글 지도 링크와 제주 지도 투영 좌표를 안전하게 만든다", () => {
    expect(googleMapsUrlFor("김녕항", 33.5582, 126.7485)).toBe(
      "https://www.google.com/maps/search/?api=1&query=33.5582%2C126.7485",
    );
    expect(googleMapsUrlFor("김녕항", null, null)).toContain("google.com/maps");
    const pt = projectJejuPoint(33.55, 126.75, "east");
    expect(pt.x).toBeGreaterThanOrEqual(20);
    expect(pt.y).toBeGreaterThanOrEqual(18);
  });
});
