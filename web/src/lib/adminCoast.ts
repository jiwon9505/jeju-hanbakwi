// 관리자 "해안 명소(꼬마 탐험대)" 탭의 자료 모양 · 쿼리 · 추가/수정 폼 계산과 검사(순수 함수).
import { JEJU_LAT_MAX, JEJU_LAT_MIN, JEJU_LNG_MAX, JEJU_LNG_MIN, type HiddenFilter } from "./admin";
import type { CoastSpot } from "./coast-spots";
import { buildQuery } from "./spots";

export type AdminCoastSpot = CoastSpot & {
  hidden: boolean;
};

export type AdminCoastSpotPage = {
  items: AdminCoastSpot[];
  next_cursor: string | null;
  total: number | null;
  size: number;
};

export type CoastSpotCreate = {
  name: string;
  kind: string;
  region: string;
  area: string;
  overview: string;
  kid_tip: string;
  lat?: number;
  lng?: number;
  caution?: string;
  official_url?: string;
};

export type CoastSpotPatch = Partial<CoastSpotCreate> & {
  hidden?: boolean;
};

export type CoastFormValues = {
  name: string;
  kind: string;
  region: string;
  area: string;
  lat: string;
  lng: string;
  overview: string;
  kid_tip: string;
  caution: string;
  official_url: string;
};

export const COAST_REGION_LABELS: Record<string, string> = {
  east: "동쪽",
  west: "서쪽",
  south: "남쪽",
  north: "북쪽",
};

export const COAST_KIND_LABELS: Record<string, string> = {
  beach: "해변",
  sight: "해안 명소",
  port: "포구 · 항",
  island: "섬",
};

export function adminCoastSpotsQuery(params: {
  q?: string;
  region?: string;
  kind?: string;
  hidden?: HiddenFilter;
  cursor?: string | null;
  size?: number;
}): string {
  return buildQuery({
    q: params.q?.trim() || undefined,
    region: params.region || undefined,
    kind: params.kind || undefined,
    hidden: params.hidden || undefined,
    cursor: params.cursor,
    size: params.size,
  });
}

export function emptyCoastForm(): CoastFormValues {
  return {
    name: "",
    kind: "",
    region: "",
    area: "",
    lat: "",
    lng: "",
    overview: "",
    kid_tip: "",
    caution: "",
    official_url: "",
  };
}

export function coastSpotToForm(spot: AdminCoastSpot): CoastFormValues {
  return {
    name: spot.name,
    kind: spot.kind,
    region: spot.region,
    area: spot.area ?? "",
    lat: spot.lat === null ? "" : String(spot.lat),
    lng: spot.lng === null ? "" : String(spot.lng),
    overview: spot.overview ?? "",
    kid_tip: spot.kid_tip ?? "",
    caution: spot.caution ?? "",
    official_url: spot.official_url ?? "",
  };
}

function parseOptionalNumber(text: string): { ok: true; value: number | undefined } | { ok: false } {
  const trimmed = text.trim();
  if (trimmed === "") return { ok: true, value: undefined };
  const value = Number(trimmed);
  if (!Number.isFinite(value)) return { ok: false };
  return { ok: true, value };
}

export function validateCoastForm(values: CoastFormValues): string | null {
  const name = values.name.trim();
  if (!name) return "명소 이름을 입력해 주세요.";
  if (name.length > 60) return "이름은 60자까지 입력할 수 있어요.";
  if (!values.region) return "권역(동 · 서 · 남 · 북)을 골라 주세요.";
  if (!values.kind) return "종류(해변 · 명소 · 포구 · 섬)를 골라 주세요.";

  const lat = parseOptionalNumber(values.lat);
  if (!lat.ok || (lat.value !== undefined && (lat.value < JEJU_LAT_MIN || lat.value > JEJU_LAT_MAX))) {
    return `위도는 제주 범위(${JEJU_LAT_MIN} ~ ${JEJU_LAT_MAX}) 안의 숫자로 입력해 주세요.`;
  }
  const lng = parseOptionalNumber(values.lng);
  if (!lng.ok || (lng.value !== undefined && (lng.value < JEJU_LNG_MIN || lng.value > JEJU_LNG_MAX))) {
    return `경도는 제주 범위(${JEJU_LNG_MIN} ~ ${JEJU_LNG_MAX}) 안의 숫자로 입력해 주세요.`;
  }

  const officialUrl = values.official_url.trim();
  if (officialUrl && !/^https:\/\/\S+$/.test(officialUrl)) {
    return "공식 안내 주소는 공백 없이 https:// 로 시작해야 해요.";
  }
  return null;
}

export function createCoastBody(values: CoastFormValues): CoastSpotCreate {
  const body: CoastSpotCreate = {
    name: values.name.trim(),
    kind: values.kind,
    region: values.region,
    area: values.area.trim(),
    overview: values.overview.trim(),
    kid_tip: values.kid_tip.trim(),
  };
  const lat = parseOptionalNumber(values.lat);
  const lng = parseOptionalNumber(values.lng);
  if (lat.ok && lat.value !== undefined) body.lat = lat.value;
  if (lng.ok && lng.value !== undefined) body.lng = lng.value;
  if (values.caution.trim()) body.caution = values.caution.trim();
  if (values.official_url.trim()) body.official_url = values.official_url.trim();
  return body;
}

/** 수정 폼 → PATCH /admin/coast-spots/{id} 본문. 바뀐 칸만 담습니다. caution · official_url 은 비우면 "" 로 보내 지웁니다. */
export function patchCoastBody(original: AdminCoastSpot, values: CoastFormValues): CoastSpotPatch {
  const changes: CoastSpotPatch = {};
  const name = values.name.trim();
  const area = values.area.trim();
  const overview = values.overview.trim();
  const kidTip = values.kid_tip.trim();
  const caution = values.caution.trim();
  const officialUrl = values.official_url.trim();

  if (name !== original.name) changes.name = name;
  if (values.kind !== original.kind) changes.kind = values.kind;
  if (values.region !== original.region) changes.region = values.region;
  if (area !== (original.area ?? "")) changes.area = area;
  if (overview !== (original.overview ?? "")) changes.overview = overview;
  if (kidTip !== (original.kid_tip ?? "")) changes.kid_tip = kidTip;
  if (caution !== (original.caution ?? "")) changes.caution = caution;
  if (officialUrl !== (original.official_url ?? "")) changes.official_url = officialUrl;

  const lat = parseOptionalNumber(values.lat);
  if (lat.ok && lat.value !== undefined && lat.value !== original.lat) changes.lat = lat.value;
  const lng = parseOptionalNumber(values.lng);
  if (lng.ok && lng.value !== undefined && lng.value !== original.lng) changes.lng = lng.value;

  return changes;
}
