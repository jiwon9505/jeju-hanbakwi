// 서버의 해안 명소(/coast-spots) 자료 모양과, 화면에서 쓰기 좋게 꺼내는 순수 함수.
// 자료 자체는 서버(DB)에 있고, 여기에는 계산만 둡니다(화면 없이 테스트하려고).
import type { LoadStatus } from "@/hooks/useFetched";
import type { RegionKey, Spot, SpotKind } from "./explorer-types";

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

/** 화면에 그릴 해안 명소 한 줄(정적 다국어 자료 + 서버 DB 최신 값 합본). */
export interface ExplorerCoastSpot extends Spot {
  id?: string;
  kidTip?: string;
  lat?: number | null;
  lng?: number | null;
}

/** 섬을 한 바퀴 도는 시계 방향 권역 순서(북 → 동 → 남 → 서). 자동 미리보기에서 씁니다. */
export const CLOCKWISE_REGIONS: RegionKey[] = ["north", "east", "south", "west"];

/**
 * 제주 위도(33.1~33.58) · 경도(126.15~126.98)를 330×170 지도 그림 좌표로 대략 옮깁니다.
 * 관리자가 새로 추가한 해안 명소도 지도 위에 점이 찍히게 하려는 계산입니다.
 */
export function projectJejuPoint(lat: number | null, lng: number | null, region: RegionKey): { x: number; y: number } {
  const fallback: Record<RegionKey, { x: number; y: number }> = {
    north: { x: 165, y: 26 },
    east: { x: 285, y: 76 },
    south: { x: 165, y: 148 },
    west: { x: 52, y: 86 },
  };
  if (lat === null || lng === null) return fallback[region];
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
  const x = Math.round(clamp(((lng - 126.15) / (126.98 - 126.15)) * 290 + 22, 20, 320));
  const y = Math.round(clamp(((33.58 - lat) / (33.58 - 33.1)) * 136 + 20, 18, 162));
  return { x, y };
}

/**
 * 정적 다국어 자료(SPOTS)와 서버 DB(/coast-spots)를 합쳐 지금 권역 · 종류에 맞는 목록을 만듭니다.
 * - 서버 응답이 정상("ok")이면 DB 목록을 기준으로 삼아, 관리자에서 숨긴 곳은 빠지고 수정 · 추가된 명소가 바로 반영됩니다.
 * - 서버가 아직 불러오는 중이거나 꺼져 있으면 정적 자료로 안전하게 보여 줍니다.
 */
export function mergeCoastSpots(
  baseByRegion: Record<RegionKey, Spot[]>,
  dbSpots: CoastSpot[],
  status: LoadStatus,
  region: RegionKey,
  kindFilter: SpotKind | "" = "",
): ExplorerCoastSpot[] {
  const baseByName = new Map<string, Spot>();
  for (const list of Object.values(baseByRegion)) {
    for (const spot of list) baseByName.set(spot.name.ko, spot);
  }

  let list: ExplorerCoastSpot[];
  if (status === "ok" && dbSpots.length > 0) {
    list = dbSpots
      .filter((db) => db.region === region)
      .map((db) => {
        const base = baseByName.get(db.name);
        if (base) {
          return {
            ...base,
            id: db.id,
            kind: db.kind,
            lat: db.lat,
            lng: db.lng,
            kidTip: db.kid_tip,
            // 관리자가 한국어 소개 · 동네를 고쳤으면 최신 DB 값을 바로 보여 줍니다.
            area: { ...base.area, ko: db.area || base.area.ko },
            overview: { ...base.overview, ko: db.overview || base.overview.ko },
          };
        }
        const pos = projectJejuPoint(db.lat, db.lng, db.region);
        return {
          id: db.id,
          name: { ko: db.name, en: db.name, ja: db.name, zh: db.name },
          kind: db.kind,
          area: { ko: db.area, en: db.area, ja: db.area, zh: db.area },
          x: pos.x,
          y: pos.y,
          overview: { ko: db.overview, en: db.overview, ja: db.overview, zh: db.overview },
          kidTip: db.kid_tip,
          lat: db.lat,
          lng: db.lng,
        };
      });
  } else {
    list = baseByRegion[region].map((base) => {
      const db = dbSpots.find((x) => x.name === base.name.ko);
      return { ...base, id: db?.id, kidTip: db?.kid_tip, lat: db?.lat ?? null, lng: db?.lng ?? null };
    });
  }

  return kindFilter ? list.filter((s) => s.kind === kindFilter) : list;
}

/** 실제 위치 확인용 구글 지도 링크(좌표가 있으면 좌표, 없으면 제주 + 명소 이름). */
export function googleMapsUrlFor(nameKo: string, lat?: number | null, lng?: number | null): string {
  const query = lat !== null && lat !== undefined && lng !== null && lng !== undefined ? `${lat},${lng}` : `제주 ${nameKo}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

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
