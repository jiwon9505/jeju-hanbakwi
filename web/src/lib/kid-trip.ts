// 바당이 플래너 — 서버(POST /kid-trip/plan)와 주고받는 모양과, 화면 없이 테스트할 수 있는 계산.
// 응답 모양은 docs/api.md 의 'POST /kid-trip/plan' 과 같아야 합니다.
import { SPOTS } from "./explorer-data";
import type { Lang, RegionKey, SpotKind } from "./explorer-types";

/** 함께 가는 아이의 나이대: 아기(0~3) · 유치원생(4~6) · 초등학생(7~12) · 중고등학생(13~18) */
export type Companion = "baby" | "preschool" | "elementary" | "teen";
export const COMPANIONS: Companion[] = ["baby", "preschool", "elementary", "teen"];
export const TRIP_DAYS = [1, 2, 3] as const;
export const MESSAGE_MAX = 300;

export interface KidTripRequest {
  message: string;
  days: number;
  companions: Companion | null;
  start_date: string | null;
}

export interface KidTripItem {
  slot: "morning" | "afternoon";
  spot_id: string;
  name: string;
  kind: SpotKind;
  region: RegionKey;
  kid_tip: string;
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
}

export interface KidTripPlan {
  days: KidTripDay[];
  notes: string[];
  mentioned: string[];
}

export type TripNote = "easy_walk" | "boat" | "cold_sea" | "missing" | AnswerNote;
const NOTES: TripNote[] = ["easy_walk", "boat", "cold_sea", "missing"];
/** 참고자료(R1) 챗봇 3줄: 운항 · 요금 · 개방 / 안전 · 건강 · 법규 / 해녀 작업장 · 마을어장 질문에 붙는 '바당이의 답' */
export type AnswerNote = "ask_official" | "safety_first" | "look_only";
const ANSWERS: AnswerNote[] = ["ask_official", "safety_first", "look_only"];

/** 글 질문에 대한 답 표시만 골라요(일정 알림과 따로, 답을 맨 위에 보여 주려고) */
export function answerNotes(notes: string[]): AnswerNote[] {
  return ANSWERS.filter((n) => notes.includes(n));
}

/** 고른 값으로 요청 만들기. 글은 앞뒤 빈칸을 지우고 300자까지, 날짜는 YYYY-MM-DD 일 때만 */
export function buildTripRequest(form: { message: string; days: number; companions: Companion | null; date: string }): KidTripRequest {
  return {
    message: form.message.trim().slice(0, MESSAGE_MAX),
    days: Math.min(3, Math.max(1, Math.round(form.days))),
    companions: form.companions,
    start_date: /^\d{4}-\d{2}-\d{2}$/.test(form.date) ? form.date : null,
  };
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
