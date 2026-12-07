// 오늘의 바다 신호등: 서버(/sea-conditions) 응답 모양과, 화면에 쓸 글을 만드는 순수 함수.
// green 이라도 '안전'이라고 쓰지 않고 '주의해서 가능'이라고 씁니다. 값이 없으면 '정보 없음'.
import type { Lang, RegionKey } from "./explorer-types";

export type SeaLevel = "green" | "yellow" | "red" | "unknown";
export type SeaReason = "wave" | "wind" | "rain";

export type SeaCondition = {
  region: RegionKey;
  level: SeaLevel;
  wave_m: number | null;
  wind_ms: number | null;
  rain_prob: number | null;
  reasons: SeaReason[];
};

export type SeaConditions = {
  items: SeaCondition[];
  fetched_at: string | null;
  source: string;
  source_url: string;
  official_links: { key: "sea_weather" | "tide" | string; url: string }[];
};

type SignalText = {
  title: string;
  level: Record<SeaLevel, string>;
  advice: Record<SeaLevel, string>;
  reason: Record<SeaReason, string>;
  wave: string;
  wind: string;
  rain: string;
  noValue: string;
  loading: string;
  at: string;
  note: string;
  links: Record<"sea_weather" | "tide", string>;
};

export const SIGNAL_TEXT: Record<Lang, SignalText> = {
  ko: {
    title: "오늘의 바다 신호등",
    level: { green: "주의해서 가능", yellow: "주의", red: "물가 위험", unknown: "정보 없음" },
    advice: {
      green: "파도가 잔잔한 편이에요. 그래도 어른과 함께, 물때를 꼭 확인해요.",
      yellow: "물에 들어가지 말고 모래사장 · 산책로에서 놀아요.",
      red: "오늘은 갯바위 · 방파제 · 물가에 가지 않아요. 실내나 멀리서 보기!",
      unknown: "지금 바다 정보를 못 불러왔어요. 출발 전에 공식 안내를 꼭 확인해요.",
    },
    reason: { wave: "파도 높음", wind: "바람 셈", rain: "비 올 수 있음" },
    wave: "파도", wind: "바람", rain: "비 올 확률", noValue: "모름",
    loading: "바다 정보를 불러오는 중…",
    at: "기준",
    note: "참고용이에요. 기상특보와 현장 출입 통제가 먼저예요.",
    links: { sea_weather: "기상청 바다날씨", tide: "바다누리 물때" },
  },
  en: {
    title: "Today's sea signal",
    level: { green: "OK with care", yellow: "Caution", red: "Stay off the shore", unknown: "No data" },
    advice: {
      green: "Waves look calm. Still stay with an adult and check the tide.",
      yellow: "Don't go in the water. Play on the sand or the walking path.",
      red: "No rocks, breakwaters or water's edge today. Go indoors or watch from afar!",
      unknown: "We couldn't load sea data. Check the official info before you go.",
    },
    reason: { wave: "high waves", wind: "strong wind", rain: "rain likely" },
    wave: "Waves", wind: "Wind", rain: "Rain chance", noValue: "n/a",
    loading: "Loading sea data…",
    at: "as of",
    note: "For reference only. Weather warnings and on-site closures come first.",
    links: { sea_weather: "KMA marine weather", tide: "KHOA tide times" },
  },
  ja: {
    title: "きょうの海の信号",
    level: { green: "注意すればOK", yellow: "注意", red: "水辺は危険", unknown: "情報なし" },
    advice: {
      green: "波はおだやかです。それでも大人といっしょに、潮の時刻を確かめよう。",
      yellow: "水に入らず、砂浜や遊歩道で遊ぼう。",
      red: "きょうは岩場・防波堤・水辺に行かないよ。室内か遠くから見よう！",
      unknown: "海の情報を読みこめませんでした。出発前に公式案内を確かめてね。",
    },
    reason: { wave: "波が高い", wind: "風が強い", rain: "雨のおそれ" },
    wave: "波", wind: "風", rain: "降水確率", noValue: "不明",
    loading: "海の情報を読みこみ中…",
    at: "時点",
    note: "参考用です。気象特報と現地の立入規制が優先です。",
    links: { sea_weather: "気象庁 海の天気（韓国）", tide: "潮汐情報（KHOA）" },
  },
  zh: {
    title: "今日海边信号灯",
    level: { green: "注意即可", yellow: "注意", red: "水边危险", unknown: "暂无信息" },
    advice: {
      green: "海浪比较平静。还是要和大人一起，并确认潮汐时间。",
      yellow: "不要下水，在沙滩或步道上玩。",
      red: "今天不去礁石、防波堤和水边。去室内或远远地看！",
      unknown: "暂时无法读取海况信息。出发前请确认官方信息。",
    },
    reason: { wave: "浪高", wind: "风大", rain: "可能下雨" },
    wave: "浪高", wind: "风速", rain: "降水概率", noValue: "未知",
    loading: "正在读取海况…",
    at: "截至",
    note: "仅供参考。气象特报和现场封闭管理优先。",
    links: { sea_weather: "韩国气象厅 海洋天气", tide: "潮汐时间（KHOA）" },
  },
};

/** 신호등 점 색(토큰). 정보 없음은 회색 */
export const LEVEL_DOT: Record<SeaLevel, string> = {
  green: "bg-kid-mint",
  yellow: "bg-kid-yellow",
  red: "bg-kid-red",
  unknown: "bg-kid-gray",
};

/** 권역 하나의 신호. 응답에 없으면(서버 오류 포함) 정보 없음으로 */
export function signalFor(data: SeaConditions | null, region: RegionKey): SeaCondition {
  return data?.items.find((i) => i.region === region) ?? { region, level: "unknown", wave_m: null, wind_ms: null, rain_prob: null, reasons: [] };
}

/** "파도 1.2m · 바람 7m/s · 비 올 확률 100%" — 모르는 값은 '모름' */
export function measureLine(c: SeaCondition, lang: Lang): string {
  const t = SIGNAL_TEXT[lang];
  const v = (n: number | null, unit: string, digits = 1) => (n == null ? t.noValue : `${Number(n.toFixed(digits))}${unit}`);
  return `${t.wave} ${v(c.wave_m, "m")} · ${t.wind} ${v(c.wind_ms, "m/s")} · ${t.rain} ${v(c.rain_prob, "%", 0)}`;
}

/** 색을 정한 까닭 "파도 높음 · 비 올 수 있음". 없으면 빈 글 */
export function reasonLine(c: SeaCondition, lang: Lang): string {
  return c.reasons.map((r) => SIGNAL_TEXT[lang].reason[r] ?? r).join(" · ");
}

/** "09:30 기준" (한국 시간 그대로 시:분). 없으면 빈 글 */
export function fetchedLabel(fetchedAt: string | null, lang: Lang): string {
  const m = fetchedAt?.match(/T(\d{2}):(\d{2})/);
  if (!m) return "";
  const hm = `${m[1]}:${m[2]}`;
  return lang === "en" ? `${SIGNAL_TEXT.en.at} ${hm}` : `${hm} ${SIGNAL_TEXT[lang].at}`;
}

/** 공식 링크 이름. 모르는 key 는 주소 그대로 */
export function linkLabel(key: string, lang: Lang): string {
  return SIGNAL_TEXT[lang].links[key as "sea_weather" | "tide"] ?? key;
}
