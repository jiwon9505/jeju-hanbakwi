// 서버의 해안 명소(/coast-spots) 자료 모양과, 화면에서 쓰기 좋게 꺼내는 순수 함수.
// 자료 자체는 서버(DB)에 있고, 여기에는 계산만 둡니다(화면 없이 테스트하려고).
import type { RegionKey, SpotKind } from "./explorer-types";

/** docs/api.md 의 CoastSpot 과 같은 모양 */
export interface CoastSpot {
  id: string;
  name: string;
  kind: SpotKind;
  region: RegionKey;
  area: string;
  lat: number | null;
  lng: number | null;
  overview: string;
  /** 아이와 갈 때 지킬 것 한 줄 */
  kid_tip: string;
  /** 위키미디어 사진(https://…) 또는 직접 그린 그림(/coast/C001.svg, web/public 에 있음). 없으면 null — 화면은 대체 그림을 보여 줍니다 */
  image_url: string | null;
  image_credit: string | null;
  image_license: string | null;
  image_source_url: string | null;
  /** 트윈쉽스 참고자료 3절의 '주의' 한 줄(한국어뿐). 같은 곳이 자료에 없으면 null. 옛 서버는 칸이 없을 수 있어요 */
  caution?: string | null;
  /** 참고자료의 '공식 링크'. 바뀌는 정보(운항 · 개방)는 여기서 확인하라고 보냅니다 */
  official_url?: string | null;
  // 아래는 명소 정보 카드 칸(서버 마이그레이션 010). 옛 서버는 칸이 없을 수 있어 모두 선택입니다 — lib/spot-info.ts 가 다룹니다
  /** 공공 자료(TourAPI)에서 가져온 주소. 확인 못 했으면 null */
  address?: string | null;
  /** 추천 머무는 시간(분) — 사실이 아닌 종류별 어림값 */
  stay_minutes?: number | null;
  /** 소개 글(overview)에서 뽑은 탐험 포인트(한국어뿐) */
  explore_points?: string[];
  /** image_url 이 실제 사진 · 그림 · AI 이미지 중 무엇인지 */
  image_kind?: ImageKind | null;
  info_source?: string | null;
  /** 정보를 확인한 날 (YYYY-MM-DD) */
  info_checked_at?: string | null;
  hours?: string | null;
  fee?: string | null;
  closed_days?: string | null;
  info_status?: "확인됨" | "검증 필요";
  /** DB 에 마지막으로 넣은 때 (ISO 8601) */
  updated_at?: string | null;
}

export type ImageKind = "photo" | "illustration" | "ai";

export interface SpotPhotoInfo {
  url: string;
  credit: string;
  license: string;
  sourceUrl: string;
}

/** 한국어 이름으로 사진을 찾습니다. 사진 정보가 하나라도 빠지면 없는 것으로 봅니다(출처 없이 보여 주지 않으려고). */
export function photoFor(nameKo: string, list: CoastSpot[]): SpotPhotoInfo | null {
  const s = list.find((x) => x.name === nameKo);
  if (!s?.image_url || !s.image_credit || !s.image_license || !s.image_source_url) return null;
  return { url: s.image_url, credit: s.image_credit, license: s.image_license, sourceUrl: s.image_source_url };
}

export interface AiPhotoInfo {
  url: string;
  /** 이미지를 만든 도구 이름(출처 줄에 그대로) */
  tool: string;
}

/** 명소의 AI 실사화 이미지를 찾습니다. table 은 '명소 번호 → 만든 도구'(explorer-data.ts 의 AI_COAST_PHOTOS).
 *  표에 없는 곳이나 서버 자료를 아직 못 불러온 경우는 null — 화면은 원래 사진 · 그림을 보여 줍니다. */
export function aiPhotoFor(nameKo: string, list: CoastSpot[], table: Record<string, string>): AiPhotoInfo | null {
  const s = list.find((x) => x.name === nameKo);
  const tool = s ? table[s.id]?.trim() : "";
  return s && tool ? { url: `/real/coast/${s.id}.jpg`, tool } : null;
}

export interface SpotReference {
  caution: string | null;
  url: string | null;
}

/** 한국어 이름으로 참고자료의 주의 · 공식 링크를 찾습니다. 둘 다 없으면 null(화면에 아무것도 안 그림).
 *  링크는 http(s) 로 시작할 때만 씁니다 — 이상한 주소(javascript: 등)를 단추로 만들지 않으려고. */
export function referenceFor(nameKo: string, list: CoastSpot[]): SpotReference | null {
  const s = list.find((x) => x.name === nameKo);
  const caution = s?.caution?.trim() || null;
  const url = s?.official_url && /^https?:\/\//.test(s.official_url) ? s.official_url : null;
  return caution || url ? { caution, url } : null;
}
