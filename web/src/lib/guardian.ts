// 보호자 한눈 보기 — 오늘 네 권역 신호등 · 꼭 지킬 안전수칙 5개 · 긴급 전화 · 공식 링크를 한 화면에.
// 안전수칙과 전화번호는 새로 지어내지 않고, 이미 있는 문구(UI_TEXT)와 연락처(CONTACTS)에서 골라 씁니다.
// 서버가 꺼졌거나 값이 없으면 '안전'으로 넘겨짚지 않고 '정보 없음 — 공식 안내 확인'으로 보여 줍니다.
import { CONTACTS, REF_LINKS, REGION_ORDER } from "./explorer-data";
import { UI_TEXT, type UiText } from "./explorer-i18n";
import type { Lang, RegionKey } from "./explorer-types";
import { signalFor, SIGNAL_TEXT, type SeaConditions, type SeaLevel } from "./sea-signal";

type GuardianText = {
  button: string;
  title: string;
  lead: string;
  signals: string;
  unknown: string;
  rules: string;
  call: string;
  links: string;
  close: string;
};

export const GUARDIAN_TEXT: Record<Lang, GuardianText> = {
  ko: {
    button: "보호자",
    title: "보호자 한눈 보기",
    lead: "아이와 출발하기 전에 한 번만 확인해 주세요.",
    signals: "오늘의 바다 신호등 (4개 권역)",
    unknown: "정보 없음 — 공식 안내 확인",
    rules: "꼭 지킬 안전수칙 5가지",
    call: "긴급 전화",
    links: "공식 안내",
    close: "닫기",
  },
  en: {
    button: "Parents",
    title: "Parent quick view",
    lead: "Please take a quick look before you head out with your child.",
    signals: "Today's sea signal (4 areas)",
    unknown: "No data — check official info",
    rules: "5 safety rules to keep",
    call: "Emergency calls",
    links: "Official info",
    close: "Close",
  },
  ja: {
    button: "保護者",
    title: "保護者 ひと目チェック",
    lead: "お子さんと出発する前に、一度だけ確かめてください。",
    signals: "きょうの海の信号（4つの地域）",
    unknown: "情報なし — 公式案内を確認",
    rules: "かならず守る安全ルール 5つ",
    call: "緊急電話",
    links: "公式案内",
    close: "閉じる",
  },
  zh: {
    button: "家長",
    title: "家長一覽",
    lead: "和孩子出發前，請先確認一次。",
    signals: "今日海邊信號燈（4個區域）",
    unknown: "暫無資訊 — 請確認官方資訊",
    rules: "一定要遵守的 5 條安全守則",
    call: "緊急電話",
    links: "官方資訊",
    close: "關閉",
  },
};

/** 신호 한 줄에 쓸 이름. 정보 없음은 '정보 없음 — 공식 안내 확인'으로 (안전으로 보이지 않게) */
export function guardianLevelLabel(level: SeaLevel, lang: Lang): string {
  return level === "unknown" ? GUARDIAN_TEXT[lang].unknown : SIGNAL_TEXT[lang].level[level];
}

/** 네 권역 신호. 서버 응답이 없거나(null) 권역이 빠지면 그 권역은 정보 없음 */
export function guardianSignals(data: SeaConditions | null): { region: RegionKey; level: SeaLevel }[] {
  return REGION_ORDER.map((region) => ({ region, level: signalFor(data, region).level }));
}

/**
 * 꼭 지킬 안전수칙 5개 — 이미 화면에 있는 안전 문구만 골랐어요(물가 안전 · 파도 · 구명조끼 · 날카로운 것 · 출입 통제).
 * 출처: Manners(약속 · 안내)와 PloggingGuide(바다 지킴이 체크리스트)의 같은 문구.
 */
export const GUARDIAN_RULE_KEYS = ["safeWater", "wave", "plogRule7", "plogRule2", "r3"] as const;

export function guardianRules(t: UiText): string[] {
  return GUARDIAN_RULE_KEYS.map((k) => (k === "r3" ? `${t.r3}: ${t.r3d}` : t[k]));
}

/** 긴급 전화: 바다 사고 119 → 경찰 112 → 관광안내 1330 순서 (번호는 CONTACTS 그대로) */
export const GUARDIAN_CALL_IDS = ["119", "112", "1330"] as const;

export function guardianContacts(lang: Lang): { number: string; tel: string; name: string; urgent: boolean }[] {
  const t = UI_TEXT[lang];
  return GUARDIAN_CALL_IDS.flatMap((id) => {
    const c = CONTACTS.find((x) => x.id === id);
    // 이름 앞의 번호("119 긴급 구조")는 큰 글씨 번호와 겹쳐서 뺍니다
    return c ? [{ number: c.number, tel: c.tel, name: t[c.name].replace(/^\d+\s*/, ""), urgent: c.urgent }] : [];
  });
}

/** 공식 링크 두 개(기상청 바다날씨 · 바다누리 물때). 서버가 꺼져도 보여야 해서 화면 안 주소를 씁니다 */
export const GUARDIAN_LINKS = [
  { key: "sea_weather", url: REF_LINKS.seaWeather },
  { key: "tide", url: REF_LINKS.tide },
] as const;
