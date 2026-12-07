// 바당이 플래너 — 서버(POST /kid-trip/plan)와 주고받는 모양과, 화면 없이 테스트할 수 있는 계산.
// 응답 모양은 docs/api.md 의 'POST /kid-trip/plan' 과 같아야 합니다.
import { KID_FOOD_PLACES, SEA_FOOD_NAMES, SPOTS } from "./explorer-data";
import type { Lang, RegionKey, SpotKind } from "./explorer-types";

/** 서버로 보내는 아이 나이대: 유치원생(4~6) · 초등학생(7~12) · 중고등학생(13~18).
 *  화면의 칩은 머리말 나이대와 같은 것을 써요(lib/age.ts 의 PLANNER_AGES → ageToCompanion) */
export type Companion = "preschool" | "elementary" | "teen";
export const COMPANIONS: Companion[] = ["preschool", "elementary", "teen"];
export const TRIP_DAYS = [1, 2, 3] as const;
export const MESSAGE_MAX = 300;

export interface KidTripRequest {
  message: string;
  days: number;
  companions: Companion | null;
  start_date: string | null;
  rainy: boolean; // 비 오는 날 코스도 함께 받기
}

/** 앞 곳에서 이 곳까지 이동 어림(곧은 거리 × 1.4, 시속 35km). 늘 어림이라 화면에 '(어림)'을 붙여요 */
export interface KidTripTravel {
  km: number;
  road_km: number;
  minutes: number;
  approx: true;
}

/** 점심 — 허니팁 식당(서버 사본). match: town 같은 동네 · region 같은 권역(식당 좌표가 없어 거리는 몰라요) */
export interface KidTripLunch {
  name: string;
  dish: string;
  query: string;
  area: string;
  match: "town" | "region";
}

/** 비 오는 날 대신 갈 실내 관광지(DB indoor=true) */
export interface KidTripIndoor {
  spot_id: number;
  title: string;
  category: string;
  km: number;
  minutes: number;
  approx: true;
}

export interface KidTripItem {
  slot: "morning" | "afternoon";
  spot_id: string;
  name: string;
  kind: SpotKind;
  region: RegionKey;
  kid_tip: string;
  travel?: KidTripTravel | null; // 예전 서버 답에는 없어요
}

/** 그날 해안 명소 가까이 어린이와 갈 만한 곳(서버가 DB 관광지에서 골라 줌, 12km 안 · 최대 2곳) */
export interface KidTripNearby {
  spot_id: number;
  title: string;
  category: string;
  indoor: boolean;
  km: number;
}

export interface KidTripDay {
  day: number;
  date: string | null;
  region: RegionKey;
  items: KidTripItem[];
  nearby?: KidTripNearby[]; // 예전 서버 답에는 없어요
  lunch?: KidTripLunch[];
  sea_level?: "green" | "yellow" | "red" | "unknown" | null; // 오늘인 날만
  rainy_course?: KidTripIndoor[] | null; // 비 · 빨강일 때만(빈 목록 = 가까운 실내 없음)
}

export interface KidTripPlan {
  days: KidTripDay[];
  notes: string[];
  mentioned: string[];
}

export type TripNote = "easy_walk" | "boat" | "cold_sea" | "missing" | "rest" | "sea_red" | "sea_unknown" | "no_indoor" | AnswerNote;
// 바다 신호(빨강 · 정보 없음)가 먼저 눈에 띄게 앞에 둬요
const NOTES: TripNote[] = ["sea_red", "sea_unknown", "rest", "easy_walk", "boat", "cold_sea", "missing", "no_indoor"];
/** 참고자료(R1) 챗봇 3줄: 운항 · 요금 · 개방 / 안전 · 건강 · 법규 / 해녀 작업장 · 마을어장 질문에 붙는 '바당이의 답' */
export type AnswerNote = "ask_official" | "safety_first" | "look_only";
const ANSWERS: AnswerNote[] = ["ask_official", "safety_first", "look_only"];

/** 글 질문에 대한 답 표시만 골라요(일정 알림과 따로, 답을 맨 위에 보여 주려고) */
export function answerNotes(notes: string[]): AnswerNote[] {
  return ANSWERS.filter((n) => notes.includes(n));
}

/** 고른 값으로 요청 만들기. 글은 앞뒤 빈칸을 지우고 300자까지, 날짜는 YYYY-MM-DD 일 때만 */
export function buildTripRequest(form: { message: string; days: number; companions: Companion | null; date: string; rainy?: boolean }): KidTripRequest {
  return {
    message: form.message.trim().slice(0, MESSAGE_MAX),
    days: Math.min(3, Math.max(1, Math.round(form.days))),
    companions: form.companions,
    start_date: /^\d{4}-\d{2}-\d{2}$/.test(form.date) ? form.date : null,
    rainy: Boolean(form.rainy),
  };
}

/** 이동 어림 글: '약 {n}분 (어림)' 틀에 분을 넣어요. 값이 없거나 이상하면 null(지어내지 않음) */
export function travelText(travel: Pick<KidTripTravel, "minutes"> | null | undefined, template: string): string | null {
  if (!travel || !Number.isFinite(travel.minutes) || travel.minutes <= 0) return null;
  return template.replace("{n}", String(Math.round(travel.minutes)));
}

/** 길찾기는 지도 앱에서 — 구글 지도 길찾기(공식 Maps URL, 자동차). 이름으로 찾아서 가게 · 명소 번호가 바뀌어도 살아 있어요 */
export function directionsUrl(fromName: string, toName: string): string {
  const q = (s: string) => encodeURIComponent(`제주 ${s}`);
  return `https://www.google.com/maps/dir/?api=1&origin=${q(fromName)}&destination=${q(toName)}&travelmode=driving`;
}

/** 점심 식당의 메뉴 · 동네를 고른 언어로(화면의 허니팁 목록에서 찾아요). 모르면 서버가 준 한국어 그대로 */
export function lunchText(place: KidTripLunch, lang: Lang): { dish: string; area: string } {
  if (lang === "ko") return { dish: place.dish, area: place.area };
  const known = KID_FOOD_PLACES.find((f) => f.name === place.name);
  return { dish: SEA_FOOD_NAMES[place.dish]?.[lang] ?? place.dish, area: known?.area[lang] ?? place.area };
}

/** 비 오는 날 코스를 보여 줄까: 서버가 코스(빈 목록 포함)를 줬을 때만. null · 없음은 맑은 날 */
export function hasRainyCourse(day: KidTripDay): boolean {
  return Array.isArray(day.rainy_course);
}

/** 서버가 준 한국어 명소 이름을 고른 언어로(화면의 SPOTS 에서 찾아요). 모르는 이름이면 그대로 */
export function spotName(nameKo: string, region: RegionKey, lang: Lang): string {
  const spot = (SPOTS[region] ?? []).find((s) => s.name.ko === nameKo);
  return spot ? spot.name[lang] : nameKo;
}

/** 화면이 아는 알림 코드만(서버가 새 코드를 보내도 화면이 죽지 않게) */
export function knownNotes(notes: string[]): TripNote[] {
  return NOTES.filter((n) => notes.includes(n));
}

const LOCALE: Record<Lang, string> = { ko: "ko-KR", en: "en-US", ja: "ja-JP", zh: "zh-TW" };

/** '2027-07-20' → '7월 20일 (화)' 처럼. 시간대 때문에 하루 밀리지 않게 UTC 로 읽어요 */
export function tripDate(iso: string | null, lang: Lang): string | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const d = new Date(`${iso}T00:00:00Z`);
  return new Intl.DateTimeFormat(LOCALE[lang], { month: "short", day: "numeric", weekday: "short", timeZone: "UTC" }).format(d);
}
