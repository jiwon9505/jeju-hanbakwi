import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchSeaConditions } from "./api";
import { fetchedLabel, linkLabel, measureLine, reasonLine, SIGNAL_TEXT, signalFor, type SeaConditions } from "./sea-signal";

const data: SeaConditions = {
  items: [
    { region: "east", level: "yellow", wave_m: 1.48, wind_ms: 7.19, rain_prob: 100, reasons: ["wave", "rain"] },
    { region: "south", level: "unknown", wave_m: null, wind_ms: 3, rain_prob: null, reasons: [] },
  ],
  fetched_at: "2026-12-07T09:32:57+09:00",
  source: "Open-Meteo",
  source_url: "https://open-meteo.com/",
  official_links: [{ key: "sea_weather", url: "https://www.weather.go.kr/" }, { key: "tide", url: "https://www.khoa.go.kr/" }],
};

describe("signalFor", () => {
  it("권역 신호를 찾아요", () => {
    expect(signalFor(data, "east").level).toBe("yellow");
  });

  it("응답에 없거나 서버 오류(null)면 '안전'이 아니라 정보 없음", () => {
    expect(signalFor(data, "west").level).toBe("unknown");
    expect(signalFor(null, "north")).toEqual({ region: "north", level: "unknown", wave_m: null, wind_ms: null, rain_prob: null, reasons: [] });
  });
});

describe("글 만들기", () => {
  it("값 줄: 소수 한 자리, 모르는 값은 '모름'", () => {
    expect(measureLine(signalFor(data, "east"), "ko")).toBe("파도 1.5m · 바람 7.2m/s · 비 올 확률 100%");
    expect(measureLine(signalFor(data, "south"), "en")).toBe("Waves n/a · Wind 3m/s · Rain chance n/a");
  });

  it("까닭 줄", () => {
    expect(reasonLine(signalFor(data, "east"), "ko")).toBe("파도 높음 · 비 올 수 있음");
    expect(reasonLine(signalFor(data, "south"), "ko")).toBe("");
  });

  it("받아 온 시각은 한국 시간 시:분, 없으면 빈 글", () => {
    expect(fetchedLabel(data.fetched_at, "ko")).toBe("09:32 기준");
    expect(fetchedLabel(data.fetched_at, "en")).toBe("as of 09:32");
    expect(fetchedLabel(null, "ja")).toBe("");
  });

  it("공식 링크 이름, 모르는 key 는 그대로", () => {
    expect(linkLabel("tide", "ko")).toBe("바다누리 물때");
    expect(linkLabel("other", "zh")).toBe("other");
  });

  it("어느 언어에도 '안전' 이라는 말을 쓰지 않아요 (초록도 '주의해서 가능')", () => {
    expect(SIGNAL_TEXT.ko.level.green).not.toContain("안전");
    for (const lang of ["ko", "en", "ja", "zh"] as const) {
      expect(Object.keys(SIGNAL_TEXT[lang].level)).toEqual(["green", "yellow", "red", "unknown"]);
    }
  });
});

describe("fetchSeaConditions", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("/sea-conditions 를 불러 그대로 돌려줘요", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => data });
    vi.stubGlobal("fetch", fetchMock);
    expect(await fetchSeaConditions()).toEqual(data);
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/sea-conditions$/);
  });

  it("서버 오류면 던져요 (hook 이 정보 없음으로 바꿔요)", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 503 }));
    await expect(fetchSeaConditions()).rejects.toThrow("503");
  });
});
