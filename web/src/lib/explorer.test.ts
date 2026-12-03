import { describe, expect, it } from "vitest";
import { clampIndex, htmlLang, introLine, stepIndex, mapPercent, missionLabel, spotListTitle, wordReading } from "./explorer";
import { BADANG_VOICE, COPERNICUS_CREDIT, CREW_ORDER, CREW_SPEECH, HAENYEO_IMO_VOICE, MISSION_NAME, OFFICIAL_LINKS, REAL_VIEWS, REF_LINKS, REGION_ORDER, SPOTS, WORD_VOICE, WORDS } from "./explorer-data";
import { CREW_TEXT, KIND_TEXT, REGION_TEXT, UI_TEXT } from "./explorer-i18n";
import { distanceLabel, KID_PLACES, NEARBY } from "./explorer-nearby";
import type { Localized } from "./explorer-types";

const HANGUL = /[가-힣]/;
const OTHER_LANGS = ["en", "ja", "zh"] as const;

describe("mapPercent", () => {
  it("지도 가운데는 50%", () => {
    expect(mapPercent(165, 85)).toEqual({ left: 50, top: 50 });
  });
});

describe("stepIndex — 이전 · 다음 명소", () => {
  it("다음 · 이전으로 한 칸씩, 끝과 처음은 이어져요", () => {
    expect(stepIndex(0, 1, 5)).toBe(1);
    expect(stepIndex(4, 1, 5)).toBe(0); // 마지막 다음은 처음
    expect(stepIndex(0, -1, 5)).toBe(4); // 처음 이전은 마지막
    expect(stepIndex(2, -1, 5)).toBe(1);
    expect(stepIndex(0, 1, 0)).toBe(0); // 명소가 없으면 0
  });
});

describe("clampIndex", () => {
  it("목록보다 큰 번호는 마지막으로", () => {
    expect(clampIndex(6, 4)).toBe(3);
  });
  it("빈 목록이면 0", () => {
    expect(clampIndex(2, 0)).toBe(0);
  });
});

describe("spotListTitle", () => {
  it("언어마다 다른 제목", () => {
    expect(spotListTitle("west", 7, "ko")).toBe("서쪽 해안 명소 7곳");
    expect(spotListTitle("west", 7, "en")).toBe("West coast · 7 spots");
  });
});

describe("missionLabel / wordReading / htmlLang", () => {
  it("미션 이름은 소리 나는 대로 적고 언어별 낱말을 붙인다", () => {
    expect(missionLabel("바당", "ko")).toBe("바당 미션");
    expect(missionLabel("바당", "en")).toBe("Badang mission");
    expect(missionLabel("불턱", "ja")).toBe("プルトク ミッション");
  });
  it("바다 낱말 읽는 법: 한국어 화면은 비움", () => {
    expect(wordReading("테왁", "en")).toBe("[te-wak]");
    expect(wordReading("테왁", "ko")).toBe("");
  });
  it("중국어는 번체 표시", () => {
    expect(htmlLang("zh")).toBe("zh-Hant");
  });
});

describe("번역 점검 — 한국어가 아닌 화면에 한글이 남지 않게", () => {
  const noHangul = (label: string, value: Localized) => {
    for (const lang of OTHER_LANGS) {
      expect(HANGUL.test(value[lang]), `${label} (${lang}): ${value[lang]}`).toBe(false);
    }
  };

  it("명소 이름 · 지역 · 소개글", () => {
    for (const list of Object.values(SPOTS)) {
      for (const s of list) {
        noHangul(`${s.name.ko} 이름`, s.name);
        noHangul(`${s.name.ko} 지역`, s.area);
        noHangul(`${s.name.ko} 소개`, s.overview);
      }
    }
  });
  it("바다 낱말 카드 (낱말 자체는 한국어 그대로)", () => {
    for (const w of WORDS) {
      noHangul(`${w.word} 장소`, w.place);
      noHangul(`${w.word} 읽는 법`, w.reading);
      noHangul(`${w.word} 뜻`, w.meaning);
      noHangul(`${w.word} 이야기`, w.story);
    }
  });
  it("미션 이름 · 명소 종류 · 권역", () => {
    for (const m of Object.values(MISSION_NAME)) noHangul(`미션 ${m.ko}`, m);
    for (const k of Object.values(KIND_TEXT)) noHangul(`종류 ${k.ko}`, k);
    for (const r of Object.values(REGION_TEXT)) {
      for (const lang of OTHER_LANGS) expect(r[lang].some((s) => HANGUL.test(s))).toBe(false);
    }
  });
  it("화면 문구와 크루 (크루의 원래 한국어 이름 sub 는 일부러 한글)", () => {
    for (const lang of OTHER_LANGS) {
      for (const v of Object.values(UI_TEXT[lang])) expect(HANGUL.test(v), `${lang}: ${v}`).toBe(false);
      for (const c of Object.values(CREW_TEXT[lang])) {
        expect(HANGUL.test(c.name + c.role + c.quote), `${lang}: ${c.name}`).toBe(false);
      }
    }
  });
});

describe("근처 어린이 체험·박물관", () => {
  it("모든 해안 명소에 한 곳씩, 있는 장소만", () => {
    for (const list of Object.values(SPOTS)) {
      for (const s of list) {
        const near = NEARBY[s.name.ko];
        expect(near, s.name.ko).toBeDefined();
        expect(KID_PLACES[near.id]).toBeDefined();
      }
    }
  });
  it("장소가 두 해안에 겹치지 않는다", () => {
    const ids = Object.values(NEARBY).map((n) => n.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("쓰지 않는 장소 자료는 남기지 않는다", () => {
    const used = new Set(Object.values(NEARBY).map((n) => n.id));
    expect(Object.keys(KID_PLACES).filter((id) => !used.has(id as never))).toEqual([]);
  });
  it("다른 언어에 한글이 남지 않는다", () => {
    for (const p of Object.values(KID_PLACES)) {
      for (const lang of OTHER_LANGS) {
        expect(HANGUL.test(p.name[lang] + p.area[lang] + p.desc[lang]), `${p.name.ko} (${lang})`).toBe(false);
      }
    }
  });
  it("거리 글자", () => {
    expect(distanceLabel(3.14, "ko")).toBe("직선 약 3.1km");
    expect(distanceLabel(3, "en")).toBe("about 3.0 km (straight line)");
  });
});

describe("순서", () => {
  it("권역 탭과 크루는 동 → 서 → 남 → 북", () => {
    expect(REGION_ORDER).toEqual(["east", "west", "south", "north"]);
    expect(CREW_ORDER).toEqual(["tewagi", "gujaengi", "sumbi", "sungsungi"]);
  });
});

describe("자료 점검", () => {
  it("모든 명소는 지도 안(330×170)에 있다", () => {
    for (const list of Object.values(SPOTS)) {
      for (const s of list) {
        expect(s.x).toBeGreaterThanOrEqual(0);
        expect(s.x).toBeLessThanOrEqual(330);
        expect(s.y).toBeGreaterThanOrEqual(0);
        expect(s.y).toBeLessThanOrEqual(170);
      }
    }
  });
  it("네 언어 모두 같은 문구 칸을 갖는다", () => {
    const keys = Object.keys(UI_TEXT.ko).sort();
    for (const lang of OTHER_LANGS) {
      expect(Object.keys(UI_TEXT[lang]).sort()).toEqual(keys);
    }
  });
  it("크루 이름은 언어마다 발음대로 적고, 한국어가 아니면 원래 이름을 곁에 둔다", () => {
    expect(CREW_TEXT.en.tewagi.name).toBe("Tewagi");
    expect(CREW_TEXT.ja.sumbi.name).toBe("スムビ");
    for (const lang of OTHER_LANGS) {
      for (const line of Object.values(CREW_TEXT[lang])) {
        expect(line.sub.length).toBeGreaterThan(0);
      }
    }
  });
  it("명소의 낱말·미션은 자료에 있는 것만 쓴다", () => {
    for (const list of Object.values(SPOTS)) {
      for (const s of list) {
        if (s.word) expect(WORDS.some((w) => w.word === s.word)).toBe(true);
        if (s.mission) expect(MISSION_NAME[s.mission]).toBeDefined();
      }
    }
  });
});

describe("크루 인사 — 나는 ○○야!", () => {
  it("받침이 없으면 '야', 있으면 '이야'", () => {
    expect(introLine("테왁이", "혼저 옵서예!")).toBe("나는 테왁이야! 혼저 옵서예!");
    expect(introLine("숨비", "휘이~ 모여라!")).toBe("나는 숨비야! 휘이~ 모여라!");
    expect(introLine("바당", "안녕!")).toBe("나는 바당이야! 안녕!");
    expect(introLine("Tom", "Hi")).toBe("나는 Tom야! Hi");
  });

  it("크루마다 목소리가 서로 다르고, 모두 귀엽게 높은 목소리(높이 1.2 이상)", () => {
    const voices = CREW_ORDER.map((id) => `${CREW_SPEECH[id].pitch}/${CREW_SPEECH[id].rate}`);
    expect(new Set(voices).size).toBe(CREW_ORDER.length);
    for (const id of CREW_ORDER) {
      expect(CREW_SPEECH[id].pitch).toBeGreaterThanOrEqual(1.2);
      expect(CREW_SPEECH[id].pitch).toBeLessThanOrEqual(2); // 브라우저 음성 높이는 0~2
    }
  });

  it("꼬마 탐험대(바당이 · 크루 · 낱말 읽기)는 남자 어린이, 해녀 이모는 낮고 느린 할머니 목소리", () => {
    for (const voice of [BADANG_VOICE, WORD_VOICE, ...CREW_ORDER.map((id) => CREW_SPEECH[id])]) {
      expect(voice.gender).toBe("male");
      expect(voice.pitch).toBeGreaterThan(1); // 어른 남자보다 높게 → 어린이
    }
    expect(HAENYEO_IMO_VOICE.gender).toBe("female");
    expect(HAENYEO_IMO_VOICE.pitch).toBeLessThan(1);
    expect(HAENYEO_IMO_VOICE.rate).toBeLessThan(1);
  });
});

describe("트윈쉽스 참고자료(R1) 반영 — 지킬 것 · 공식 링크", () => {
  it("3.7 안전 문구 4개는 한국어 원문 그대로", () => {
    const ko = UI_TEXT.ko;
    expect(ko.safeDolphin).toBe("야생 돌고래는 볼 수도, 못 볼 수도 있어요. 배로 가까이 다가가거나 쫓아가는 등 돌고래를 방해하면 과태료(200만 원 이하)를 받을 수 있어요.");
    expect(ko.safeFerry).toBe("배는 날씨 때문에 갑자기 안 뜰 수 있어요. 신분증을 챙기고, 운항은 공식 링크에서 확인하세요.");
    expect(ko.safeFarm).toBe("바다 체험은 눈으로! 마을어장의 전복·소라 등은 주인이 있어 따면 안 돼요. 해루질은 시간·장소 제한이 있을 수 있으니 제주도 안내를 확인하세요.");
    expect(ko.safeWater).toBe("갯바위·포구에 가기 전에 물때와 바다 날씨를 확인하고, 카약·스노클링은 구명조끼 필수. 위급하면 119.");
  });

  it("다른 언어도 과태료 금액 · 119 를 빠뜨리지 않는다", () => {
    for (const lang of ["en", "ja", "zh"] as const) {
      expect(UI_TEXT[lang].safeDolphin).toMatch(/200|2 million/);
      expect(UI_TEXT[lang].safeWater).toMatch(/119/);
    }
  });

  it("바다 안전은 '바다에서 지킬 것'에 합쳐서 겹치는 문구(따로 된 제목 · 짧은 마을어장 설명)가 없다", () => {
    for (const lang of ["ko", "en", "ja", "zh"] as const) {
      const keys = Object.keys(UI_TEXT[lang]);
      expect(keys).not.toContain("safeTitle");
      expect(keys).not.toContain("safeFarmT");
      expect(keys).not.toContain("r2d");
    }
  });

  it("공식 링크는 참고자료 1절 주소를 쓴다", () => {
    const href = (id: string) => OFFICIAL_LINKS.find((l) => l.id === id)?.href;
    expect(href("ferry")).toBe(REF_LINKS.ferryStatus);
    expect(href("kma")).toBe(REF_LINKS.seaWeather);
    expect(href("visitjeju")).toBe(REF_LINKS.visitjeju);
    expect(href("kasi")).toContain("astro.kasi.re.kr");
    expect(href("jejueo")).toContain("jeju.go.kr/jejueo");
    expect(href("jejueoArchive")).toBe("https://www.jeju.go.kr/jedu/map/record.htm");
    expect(REF_LINKS.dolphinLaw).toContain("law.go.kr");
    // 링크 제목 · 설명이 4개 언어 모두 있다
    for (const lang of ["ko", "en", "ja", "zh"] as const)
      for (const l of OFFICIAL_LINKS) {
        expect(UI_TEXT[lang][l.id]).toBeTruthy();
        expect(UI_TEXT[lang][`${l.id}D` as keyof typeof UI_TEXT.ko]).toBeTruthy();
      }
  });
});

describe("바닥 문구 — 학습용 결과물 표시", () => {
  it("4개 언어 모두 '학습용 결과물(공식 안내 아님)' 뜻을 담는다", () => {
    expect(UI_TEXT.ko.foot1).toContain("학습용 결과물(공식 안내 아님)");
    expect(UI_TEXT.en.foot1).toMatch(/not official/);
    expect(UI_TEXT.ja.foot1).toContain("公式案内ではありません");
    expect(UI_TEXT.zh.foot1).toContain("非官方");
    expect(UI_TEXT.ko.footRights).toContain("결과물의 권리는 교육생에게");
    for (const lang of ["en", "ja", "zh"] as const) expect(UI_TEXT[lang].footRights).toContain("R1");
  });
});

describe("첫 화면 배지 — 학습용 결과물 요약", () => {
  it("4개 언어 모두 맨 위 배지에 '공식 안내 아님'을 담는다", () => {
    expect(UI_TEXT.ko.learnBadge).toContain("학습용 결과물");
    expect(UI_TEXT.ko.learnBadge).toContain("공식 안내 아님");
    expect(UI_TEXT.en.learnBadge).toMatch(/Not official/);
    expect(UI_TEXT.ja.learnBadge).toContain("公式案内ではありません");
    expect(UI_TEXT.zh.learnBadge).toContain("非官方");
  });
});

describe("실제 해안 풍경 보기 — AI 실사화 이미지 출처", () => {
  it("참고자료 4.1 이미지 3장, 출처는 원문 그대로, 4개 언어 제목 · 설명", () => {
    expect(REAL_VIEWS.map((v) => v.src)).toEqual(["/real/sanbang-hyeongje.jpg", "/real/hyeongje-sunrise.jpg", "/real/pogu.jpg"]);
    for (const v of REAL_VIEWS) {
      expect(v.credit).toMatch(/^AI 실사화\(근사\) · © 국토교통부 브이월드 · © OpenStreetMap contributors \(ODbL\)/);
      for (const lang of ["ko", "en", "ja", "zh"] as const) expect(v.title[lang] && v.caption[lang]).toBeTruthy();
    }
    expect(REAL_VIEWS[2].credit).not.toContain("Copernicus");
    expect(COPERNICUS_CREDIT).toContain("Copernicus WorldDEM-30 © DLR e.V. 2010-2014");
    expect(UI_TEXT.ko.realAi).toBe("AI 실사화 이미지");
    for (const lang of ["ko", "en", "ja", "zh"] as const) expect(UI_TEXT[lang].realNote).toBeTruthy();
  });
});

describe("바다 낱말 카드 — 참고자료 이야기 · 출처", () => {
  it("카드마다 3.6 이야기와 잇는 한 줄과 출처 링크가 4개 언어로 있다", () => {
    const allowed = ["ncms.nculture.org/stonecraft/story/6900", "ich.unesco.org", "jeju.go.kr/jejueo"];
    for (const w of WORDS) {
      expect(allowed.some((a) => w.ref.href.includes(a))).toBe(true);
      for (const lang of ["ko", "en", "ja", "zh"] as const) expect(w.ref.text[lang] && w.ref.source[lang]).toBeTruthy();
    }
    const ko = Object.fromEntries(WORDS.map((w) => [w.word, w.ref.text.ko]));
    expect(ko["불턱"]).toContain("원담");
    expect(ko["테왁"]).toContain("유네스코");
    expect(ko["구쟁기"]).toContain("제주어왓");
    expect(ko["물질"]).toContain("동의");
  });
});

describe("구성 5 — 바다에서 피할 것 · 추측 금지", () => {
  it("제목은 '바다에서 피할 것', 추측 금지 문구와 단추 이름이 4개 언어로 있다", () => {
    expect(UI_TEXT.ko.sec3Title).toBe("바다에서 피할 것");
    expect(UI_TEXT.ko.noGuess).toContain("추측하지 않아요");
    // 추측 금지 안내는 '가기 전에 공식 안내 확인' 한곳에만(겹치던 안내 문구 · 단추 제목은 지움)
    expect(Object.keys(UI_TEXT.ko)).not.toContain("officialNote");
    expect(Object.keys(UI_TEXT.ko)).not.toContain("mainLinks");
    for (const lang of ["ko", "en", "ja", "zh"] as const)
      for (const k of ["noGuess", "visitjeju", "kma", "ferry"] as const) expect(UI_TEXT[lang][k]).toBeTruthy();
  });
});

describe("구성 6 — 바닥 필수 고지 · 출처 모음", () => {
  it("네 칸 제목과 주의사항이 4개 언어로 있고, 주의사항에 119", () => {
    for (const lang of ["ko", "en", "ja", "zh"] as const) {
      for (const k of ["footNoticeT", "footImgT", "footSrcT", "footCautionT"] as const) expect(UI_TEXT[lang][k]).toBeTruthy();
      expect(UI_TEXT[lang].footCaution).toContain("119");
    }
    expect(UI_TEXT.ko.footImgT).toContain("AI 실사화 이미지");
  });
});
