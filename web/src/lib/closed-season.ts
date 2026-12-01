// 금어기 퀴즈의 모양과 계산(순수 함수). 자료는 서버 /closed-seasons(수산자원관리법 시행령 별표 1)에서 옵니다.
import type { Lang } from "./explorer-types";
import type { SeaView } from "./sea-life";

/** docs/api.md 의 /closed-seasons 한 줄 */
export interface ClosedSeason {
  id: string;
  name: string;
  local_name: string | null;
  group: SeaView;
  /** "MM-DD" */
  start: string;
  /** "MM-DD" — start 보다 앞이면 다음 해까지 */
  end: string;
  scope: "jeju" | "all";
  exception_where: string | null;
  exception_start: string | null;
  exception_end: string | null;
  may_change: boolean;
}

export interface ClosedSeasonList {
  items: ClosedSeason[];
  law: string;
  source_url: string;
}

function parse(mmdd: string): [number, number] {
  const [m, d] = mmdd.split("-").map(Number);
  return [m, d];
}

/** 끝 날짜가 시작보다 앞이면 다음 해로 넘어가는 기간 */
export function wrapsYear(start: string, end: string): boolean {
  return end < start;
}

const EN_MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "06-01" → 6월 1일 / Jun 1 / 6月1日 */
export function formatMonthDay(mmdd: string, lang: Lang): string {
  const [m, d] = parse(mmdd);
  if (lang === "en") return `${EN_MONTH[m - 1]} ${d}`;
  if (lang === "ko") return `${m}월 ${d}일`;
  return `${m}月${d}日`;
}

/** 기간 한 줄. 해를 넘기면 '다음 해'를 붙여요. */
export function formatPeriod(start: string, end: string, lang: Lang): string {
  const a = formatMonthDay(start, lang);
  const b = formatMonthDay(end, lang);
  const wrap = wrapsYear(start, end);
  if (lang === "ko") return `${a} ~ ${wrap ? "다음 해 " : ""}${b}`;
  if (lang === "en") return `${a} – ${b}${wrap ? " (next year)" : ""}`;
  if (lang === "ja") return `${a}～${wrap ? "翌年" : ""}${b}`;
  return `${a}～${wrap ? "隔年" : ""}${b}`;
}

/** 그날(월 · 일)이 금어기 안인지. 해를 넘기는 기간도 맞게 봐요. */
export function isClosedOn(item: Pick<ClosedSeason, "start" | "end">, month: number, day: number): boolean {
  const today = `${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  return wrapsYear(item.start, item.end) ? today >= item.start || today <= item.end : today >= item.start && today <= item.end;
}

export interface QuizQuestion {
  item: ClosedSeason;
  /** 보기 세 개(기간 "MM-DD~MM-DD") */
  choices: { start: string; end: string }[];
  answer: number;
}

/**
 * n 번째 문제. 같은 무리(수산 생물 · 물고기 · 해조류)에서 차례로 묻고,
 * 오답 보기는 다른 친구들의 서로 다른 기간에서 골라요(같은 무리 먼저). 정답 자리는 n 에 따라 돌아가요.
 * 그 친구의 예외 지역 기간(소라의 추자도 7.1~8.31)은 '틀린 답'이 아니므로 보기로 쓰지 않아요.
 * 같은 n 이면 늘 같은 문제라 화면을 다시 그려도 바뀌지 않아요.
 */
export function buildQuiz(items: ClosedSeason[], group: SeaView, n: number): QuizQuestion | null {
  const pool = items.filter((c) => c.group === group);
  if (pool.length === 0) return null;
  const item = pool[((n % pool.length) + pool.length) % pool.length];
  const key = (c: { start: string; end: string }) => `${c.start}~${c.end}`;
  const notWrong = new Set([key(item)]);
  if (item.exception_start && item.exception_end) notWrong.add(key({ start: item.exception_start, end: item.exception_end }));
  const others = [...pool, ...items.filter((c) => c.group !== group)].filter((c) => !notWrong.has(key(c)));
  const wrong: { start: string; end: string }[] = [];
  for (const c of others) {
    if (wrong.length === 2) break;
    if (!wrong.some((w) => key(w) === key(c))) wrong.push({ start: c.start, end: c.end });
  }
  const answer = ((n % 3) + 3) % 3;
  const choices = [...wrong];
  choices.splice(Math.min(answer, choices.length), 0, { start: item.start, end: item.end });
  return { item, choices, answer: Math.min(answer, choices.length - 1) };
}
