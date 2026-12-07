// 명소 정보 카드: 서버(/coast-spots)의 주소 · 추천 시간 · 탐험 포인트 · 출처 칸을 화면에 쓸 모양으로 바꾸는 순수 함수와 4개 언어 글.
// 지어내지 않기: 값이 없으면 칸을 숨기고, 확인 안 된 것은 '검증 필요'와 공식 링크로 보냅니다.
// 추천 시간은 사실이 아닌 어림값이라 늘 '추천'을 붙여 씁니다.
import type { CoastSpot, ImageKind } from "./coast-spots";
import type { Lang } from "./explorer-types";

type InfoText = {
  address: string;
  stay: string; // '추천 1시간' 앞말
  points: string;
  alwaysOpen: string;
  hours: string;
  fee: string;
  closed: string;
  verify: string;
  official: string;
  source: string;
  checked: string;
  updated: string;
  ownData: string;
  koOnly: string;
  loading: string;
  error: string;
  hourUnit: (h: number, m: number) => string;
  image: Record<ImageKind, string>;
};

export const SPOT_INFO_TEXT: Record<Lang, InfoText> = {
  ko: {
    address: "주소", stay: "추천", points: "탐험 포인트", alwaysOpen: "상시 개방 — 출입 통제는 공식 안내 확인",
    hours: "운영시간", fee: "요금", closed: "쉬는 날", verify: "검증 필요", official: "공식 안내",
    source: "출처", checked: "확인한 날", updated: "자료 갱신", ownData: "직접 정리한 소개 글", koOnly: "한국어 안내",
    loading: "명소 정보를 불러오는 중이에요", error: "명소 정보를 불러오지 못했어요 — 공식 안내에서 확인해요",
    hourUnit: (h, m) => [h && `${h}시간`, m && `${m}분`].filter(Boolean).join(" "),
    image: { photo: "실제 사진", illustration: "그림", ai: "AI 이미지" },
  },
  en: {
    address: "Address", stay: "Suggested", points: "Things to find", alwaysOpen: "Always open — check official notices for closures",
    hours: "Hours", fee: "Fee", closed: "Closed", verify: "Needs checking", official: "Official info",
    source: "Source", checked: "Checked on", updated: "Data updated", ownData: "Our own summary", koOnly: "Korean only",
    loading: "Loading spot info…", error: "Could not load spot info — check the official site",
    hourUnit: (h, m) => [h && `${h} h`, m && `${m} min`].filter(Boolean).join(" "),
    image: { photo: "Real photo", illustration: "Drawing", ai: "AI image" },
  },
  ja: {
    address: "住所", stay: "おすすめ", points: "探検ポイント", alwaysOpen: "いつでも開放 — 立入規制は公式案内で確認",
    hours: "営業時間", fee: "料金", closed: "休み", verify: "要確認", official: "公式案内",
    source: "出典", checked: "確認日", updated: "データ更新", ownData: "独自にまとめた紹介文", koOnly: "韓国語のみ",
    loading: "名所の情報を読み込み中です", error: "名所の情報を読み込めませんでした — 公式案内で確認してね",
    hourUnit: (h, m) => [h && `${h}時間`, m && `${m}分`].filter(Boolean).join(""),
    image: { photo: "実際の写真", illustration: "イラスト", ai: "AI画像" },
  },
  zh: {
    address: "地址", stay: "建議", points: "探險重點", alwaysOpen: "全天開放 — 封閉管制請看官方公告",
    hours: "開放時間", fee: "費用", closed: "休息日", verify: "待確認", official: "官方資訊",
    source: "來源", checked: "確認日期", updated: "資料更新", ownData: "自行整理的介紹", koOnly: "僅有韓文",
    loading: "景點資訊載入中", error: "無法載入景點資訊 — 請以官方資訊為準",
    hourUnit: (h, m) => [h && `${h}小時`, m && `${m}分`].filter(Boolean).join(""),
    image: { photo: "實際照片", illustration: "插圖", ai: "AI 圖片" },
  },
};

/** 운영시간 · 요금이 없는 늘 열린 곳 */
const OPEN_KINDS = new Set(["beach", "port"]);

export type MissingInfo = "address" | "hours" | "fee";

export interface SpotInfoView {
  address: string | null;
  stayMinutes: number | null;
  points: string[];
  /** 해변 · 포구이고 운영시간이 비어 있음 → '상시 개방 — 출입 통제는 공식 안내 확인' */
  alwaysOpen: boolean;
  /** 값이 있는 운영 정보만 (확인된 것) */
  facts: { key: "hours" | "fee" | "closed"; value: string }[];
  verified: boolean;
  /** 검증 필요일 때 비어 있는 항목 */
  missing: MissingInfo[];
  officialUrl: string | null;
  source: string | null;
  checkedAt: string | null;
  /** 자료를 DB 에 넣은 날(한국 날짜 YYYY-MM-DD) */
  updatedOn: string | null;
}

/** ISO 시각 → 한국 날짜 YYYY-MM-DD. 이상한 값이면 null */
export function koreanDate(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

const clean = (v: string | null | undefined) => v?.trim() || null;

/** 한국어 이름으로 명소 정보를 찾아 화면 모양으로. 서버 자료에 없으면 null(카드를 그리지 않음). */
export function spotInfoFor(nameKo: string, list: CoastSpot[]): SpotInfoView | null {
  const s = list.find((x) => x.name === nameKo);
  if (!s) return null;
  const verified = s.info_status === "확인됨";
  const address = clean(s.address);
  const facts = ([["hours", s.hours], ["fee", s.fee], ["closed", s.closed_days]] as const)
    .map(([key, v]) => ({ key, value: clean(v) }))
    .filter((f): f is { key: "hours" | "fee" | "closed"; value: string } => f.value !== null);
  const open = OPEN_KINDS.has(s.kind);
  const missing: MissingInfo[] = verified
    ? []
    : [
        ...(address ? [] : (["address"] as const)),
        ...(open || clean(s.hours) ? [] : (["hours"] as const)),
        ...(open || clean(s.fee) ? [] : (["fee"] as const)),
      ];
  const stay = s.stay_minutes;
  return {
    address,
    stayMinutes: typeof stay === "number" && stay > 0 ? stay : null,
    points: (s.explore_points ?? []).map((p) => p.trim()).filter(Boolean),
    alwaysOpen: open && !clean(s.hours),
    facts,
    verified,
    missing,
    officialUrl: s.official_url && /^https?:\/\//.test(s.official_url) ? s.official_url : null,
    source: clean(s.info_source),
    checkedAt: clean(s.info_checked_at),
    updatedOn: koreanDate(s.updated_at),
  };
}

/** 추천 시간 글: 90 → '추천 1시간 30분'. 값이 없으면 null(줄을 숨김) */
export function stayLabel(minutes: number | null, lang: Lang): string | null {
  if (!minutes) return null;
  const t = SPOT_INFO_TEXT[lang];
  return `${t.stay} ${t.hourUnit(Math.floor(minutes / 60), minutes % 60)}`;
}

/** 검증 필요 줄: '검증 필요 · 주소 · 운영시간 · 요금'. 확인됨이면 null */
export function verifyLabel(view: SpotInfoView, lang: Lang): string | null {
  if (view.verified) return null;
  const t = SPOT_INFO_TEXT[lang];
  const names: Record<MissingInfo, string> = { address: t.address, hours: t.hours, fee: t.fee };
  return [t.verify, ...view.missing.map((m) => names[m])].join(" · ");
}

/** 맨 아래 출처 줄. 공공 자료로 확인했으면 '출처 · 확인한 날', 아니면 우리 소개 글과 자료 갱신 날 */
export function sourceLabel(view: SpotInfoView, lang: Lang): string {
  const t = SPOT_INFO_TEXT[lang];
  if (view.source) return [`${t.source}: ${view.source}`, view.checkedAt && `${t.checked}: ${view.checkedAt}`].filter(Boolean).join(" · ");
  return [`${t.source}: ${t.ownData}`, view.updatedOn && `${t.updated}: ${view.updatedOn}`].filter(Boolean).join(" · ");
}

/** 지금 보여 주는 그림의 종류. AI 실사화 이미지를 대신 보여 주면 'ai', 아니면 서버 칸(없으면 출처 글로 짐작) */
export function imageKindFor(nameKo: string, list: CoastSpot[], aiShown: boolean): ImageKind | null {
  if (aiShown) return "ai";
  const s = list.find((x) => x.name === nameKo);
  if (!s) return null;
  if (s.image_kind) return s.image_kind;
  return s.image_credit === "직접 그린 그림" ? "illustration" : null;
}
