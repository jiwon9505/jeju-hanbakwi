// 마을어장 생물 조사 요약(/sea-life)의 모양과, 화면에 그릴 값을 만드는 순수 함수.
// 숫자는 서버(DB)에 있고, 여기에는 "몇 칸을 채울지 · 동그라미를 얼마나 크게" 같은 계산만 둡니다.
import type { RegionKey } from "./explorer-types";

export type Taxon = "benthos" | "seaweed";
export type Season = "spring" | "summer" | "autumn" | "winter";

export const TAXA: Taxon[] = ["benthos", "seaweed"];
export const SEASONS: Season[] = ["spring", "summer", "autumn", "winter"];

/** docs/api.md 의 /sea-life 한 칸 */
export interface SeaLifeStat {
  taxon: Taxon;
  region: RegionKey;
  season: Season;
  /** 조사 횟수 */
  samples: number;
  /** 출현종 수(누적) */
  species_count: number;
  /** 조사 한 번 평균 개체수(마리/㎡). 해조류는 null */
  density: number | null;
  /** 조사 한 번 평균 생물량(g/㎡) */
  biomass: number | null;
  /** 이 권역·계절의 대표 생물(권역 안에서 계절끼리 겹치지 않음, 최대 4개) */
  top_species: string[];
  /** 그중 잡거나 따는 수산 생물(어종) */
  catch_species: string[];
  years: number[];
  /** 그 바다에서 잡히는 대표 물고기(수협 위판 기록, 저서동물 줄에만) */
  fish_species: string[];
  /** 위판된 물고기 종 수 */
  fish_count: number | null;
  /** 위판한 날 수 */
  fish_days: number | null;
}

/** 조사가 이보다 적으면 숫자가 들쭉날쭉하니 "조사가 적어요" 표시를 붙입니다. */
export const FEW_SAMPLES = 10;

export function cellFor(items: SeaLifeStat[], taxon: Taxon, region: RegionKey, season: Season): SeaLifeStat | null {
  return items.find((c) => c.taxon === taxon && c.region === region && c.season === season) ?? null;
}

/** 한 분류 안에서 가장 큰 값 — 칸끼리 견줄 기준. 값이 하나도 없으면 0 */
export function maxOf(items: SeaLifeStat[], taxon: Taxon, field: "biomass" | "species_count" | "density"): number {
  return items.filter((c) => c.taxon === taxon).reduce((m, c) => Math.max(m, c[field] ?? 0), 0);
}

/** 0~max 사이 값을 1~5 칸으로. 값이 없으면 0칸(화면은 '자료 없음') */
export function levelOf(value: number | null, max: number): number {
  if (value == null || max <= 0) return 0;
  return Math.min(5, Math.max(1, Math.ceil((value / max) * 5)));
}

/**
 * 한눈에 보기 동그라미 지름(px). 넓이가 값에 비례하도록 제곱근을 씁니다
 * (지름을 값에 비례시키면 큰 값이 실제보다 훨씬 커 보여서).
 */
export function bubbleSize(value: number | null, max: number, min = 14, maxPx = 46): number {
  if (value == null || max <= 0) return 0;
  return Math.round(min + (maxPx - min) * Math.sqrt(Math.min(value, max) / max));
}

/** [2015, 2018, 2021] → "2015–2021", [2020] → "2020" */
export function yearRange(years: number[]): string {
  if (years.length === 0) return "";
  const lo = Math.min(...years);
  const hi = Math.max(...years);
  return lo === hi ? String(lo) : `${lo}–${hi}`;
}

/** 1234.5 → "1,235" (소수점 없이, 언어별 자리 구분) */
export function roundNumber(value: number, locale: string): string {
  return Math.round(value).toLocaleString(locale);
}

/** "수협 위판 {days}일 · {count}종" 같은 틀에 숫자를 넣어요. 값이 없으면 빈 글자. */
export function fishMeta(template: string, days: number | null, count: number | null): string {
  if (days == null || count == null) return "";
  return template.replace("{days}", String(days)).replace("{count}", String(count));
}

// ---------- 화면에서 고르는 보기: 수산 생물 · 물고기 · 해조류 ----------
// 서버 자료의 분류(Taxon)는 둘뿐이고, 물고기는 저서동물(benthos) 줄에 붙어 옵니다.
// 화면에서는 물고기를 따로 골라 볼 수 있게 '보기(SeaView)'를 셋으로 둡니다.

export type SeaView = Taxon | "fish";
export const VIEWS: SeaView[] = ["benthos", "fish", "seaweed"];

/** 이 보기가 읽을 서버 자료의 분류. 물고기는 저서동물 줄에 있어요. */
export function viewTaxon(view: SeaView): Taxon {
  return view === "fish" ? "benthos" : view;
}

/** 이 보기에서 이 칸에 그릴 자료가 있는지. 물고기는 위판 기록이 있어야 해요. */
export function hasViewData(cell: SeaLifeStat | null, view: SeaView): cell is SeaLifeStat {
  if (!cell) return false;
  return view === "fish" ? cell.fish_count != null && cell.fish_species.length > 0 : true;
}

/**
 * 한눈에 보기 동그라미에 쓸 값.
 * - 수산 생물 · 해조류: 크기 = ㎡당 생물량, 숫자 = 출현종 수
 * - 물고기: 크기 · 숫자 모두 위판된 물고기 종 수
 */
export function glanceValue(cell: SeaLifeStat | null, view: SeaView): { size: number | null; label: number | null } {
  if (!hasViewData(cell, view)) return { size: null, label: null };
  if (view === "fish") return { size: cell.fish_count, label: cell.fish_count };
  return { size: cell.biomass, label: cell.species_count };
}

/** 한 보기 안에서 동그라미 크기의 기준(가장 큰 값) */
export function glanceMax(items: SeaLifeStat[], view: SeaView): number {
  const taxon = viewTaxon(view);
  return items.filter((c) => c.taxon === taxon).reduce((m, c) => Math.max(m, glanceValue(c, view).size ?? 0), 0);
}
