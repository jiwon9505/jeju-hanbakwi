// 관리자 화면(/admin)의 자료 모양, 쿼리 문자열, 여행지 추가·수정 폼 계산과 검사(순수 함수).
// React 와 무관해서 화면 없이 테스트할 수 있습니다(admin.test.ts).
import { buildQuery, type Spot } from "./spots";

export type Me = {
  id: string;
  email: string | null;
  is_admin: boolean;
  suspended: boolean;
};

export type AdminUser = {
  id: string;
  email: string | null;
  suspended: boolean;
  created_at: string;
  favorite_count: number;
  trip_count: number;
};

export type AdminUserPage = {
  items: AdminUser[];
  next_cursor: number | null;
  size: number;
};

export type AdminSpot = Spot & {
  hidden: boolean;
  source: string;
};

export type AdminSpotPage = {
  items: AdminSpot[];
  next_cursor: number | null;
  total: number | null;
  size: number;
};

export type HiddenFilter = "" | "false" | "true";

export type SpotCreate = {
  title: string;
  category: string;
  area: string;
  address: string;
  one_liner: string;
  overview: string;
  theme_tags: string[];
  indoor: boolean;
  lat?: number;
  lng?: number;
  image_url?: string;
  image_credit?: string;
  image_source_url?: string;
};

export type SpotPatch = Partial<SpotCreate> & {
  hidden?: boolean;
};

export type SpotFormValues = {
  title: string;
  category: string;
  area: string;
  theme_tags: string[];
  one_liner: string;
  overview: string;
  address: string;
  indoor: boolean;
  lat: string;
  lng: string;
  image_url: string;
  image_credit: string;
  image_source_url: string;
};

export const MAX_THEMES = 5;
export const MAX_TITLE_LENGTH = 60;
export const MAX_PHOTO_URL = 300;
export const JEJU_LAT_MIN = 32.5;
export const JEJU_LAT_MAX = 34.5;
export const JEJU_LNG_MIN = 125.5;
export const JEJU_LNG_MAX = 127.5;

export function adminUsersQuery(params: { q?: string; cursor?: number | null; size?: number }): string {
  return buildQuery({
    q: params.q?.trim() || undefined,
    cursor: params.cursor,
    size: params.size,
  });
}

export function adminSpotsQuery(params: {
  q?: string;
  hidden?: HiddenFilter;
  cursor?: number | null;
  size?: number;
}): string {
  return buildQuery({
    q: params.q?.trim() || undefined,
    hidden: params.hidden || undefined,
    cursor: params.cursor,
    size: params.size,
  });
}

export function emptySpotForm(): SpotFormValues {
  return {
    title: "",
    category: "",
    area: "",
    theme_tags: [],
    one_liner: "",
    overview: "",
    address: "",
    indoor: false,
    lat: "",
    lng: "",
    image_url: "",
    image_credit: "",
    image_source_url: "",
  };
}

export function spotToForm(spot: AdminSpot): SpotFormValues {
  return {
    title: spot.title,
    category: spot.category,
    area: spot.area,
    theme_tags: [...spot.theme_tags],
    one_liner: spot.one_liner ?? "",
    overview: spot.overview ?? "",
    address: spot.address ?? "",
    indoor: spot.indoor,
    lat: spot.lat === null ? "" : String(spot.lat),
    lng: spot.lng === null ? "" : String(spot.lng),
    image_url: spot.image_url ?? "",
    image_credit: spot.image_credit ?? "",
    image_source_url: spot.image_source_url ?? "",
  };
}

/** 테마 칩을 눌렀을 때: 있으면 빼고, 없으면 더합니다. 이미 5개면 더하지 않습니다. */
export function toggleTheme(tags: string[], tag: string): string[] {
  if (tags.includes(tag)) return tags.filter((t) => t !== tag);
  if (tags.length >= MAX_THEMES) return tags;
  return [...tags, tag];
}

function parseOptionalNumber(text: string): { ok: true; value: number | undefined } | { ok: false } {
  const trimmed = text.trim();
  if (trimmed === "") return { ok: true, value: undefined };
  const value = Number(trimmed);
  if (!Number.isFinite(value)) return { ok: false };
  return { ok: true, value };
}

export function photoUrlProblem(url: string): string | null {
  const value = url.trim();
  if (value === "") return null;
  if (/\s/.test(value)) return "사진 주소에 공백이 들어 있어요.";
  if (value.length > MAX_PHOTO_URL) return `사진 주소는 ${MAX_PHOTO_URL}자까지 입력할 수 있어요.`;
  if (!value.startsWith("https://") && !value.startsWith("/photos/")) {
    return "사진 주소는 https:// 또는 /photos/ 로 시작해야 해요.";
  }
  return null;
}

/**
 * 추가 · 수정 폼 값을 서버에 보내기 전에 검사합니다.
 * 문제가 없으면 null, 있으면 사용자에게 바로 보여 줄 한국어 안내 문구를 돌려줍니다.
 */
export function validateSpotForm(values: SpotFormValues): string | null {
  const title = values.title.trim();
  if (!title) return "이름(제목)을 입력해 주세요.";
  if (title.length > MAX_TITLE_LENGTH) return `이름은 ${MAX_TITLE_LENGTH}자까지 입력할 수 있어요.`;
  if (!values.category) return "분류를 골라 주세요.";
  if (!values.area) return "지역을 골라 주세요.";

  const lat = parseOptionalNumber(values.lat);
  if (!lat.ok || (lat.value !== undefined && (lat.value < JEJU_LAT_MIN || lat.value > JEJU_LAT_MAX))) {
    return `위도는 제주 범위(${JEJU_LAT_MIN} ~ ${JEJU_LAT_MAX}) 안의 숫자로 입력해 주세요.`;
  }
  const lng = parseOptionalNumber(values.lng);
  if (!lng.ok || (lng.value !== undefined && (lng.value < JEJU_LNG_MIN || lng.value > JEJU_LNG_MAX))) {
    return `경도는 제주 범위(${JEJU_LNG_MIN} ~ ${JEJU_LNG_MAX}) 안의 숫자로 입력해 주세요.`;
  }

  const photoIssue = photoUrlProblem(values.image_url);
  if (photoIssue) return photoIssue;

  const sourceUrl = values.image_source_url.trim();
  if (sourceUrl && !sourceUrl.startsWith("https://")) {
    return "사진 출처 주소는 https:// 로 시작해야 해요.";
  }
  return null;
}

/** 추가 폼 → POST /admin/spots 본문. 비어 있는 선택 칸은 빼서 서버 기본값(null)을 쓰게 합니다. */
export function createBody(values: SpotFormValues): SpotCreate {
  const body: SpotCreate = {
    title: values.title.trim(),
    category: values.category,
    area: values.area,
    address: values.address.trim(),
    one_liner: values.one_liner.trim(),
    overview: values.overview.trim(),
    theme_tags: values.theme_tags,
    indoor: values.indoor,
  };
  const lat = parseOptionalNumber(values.lat);
  const lng = parseOptionalNumber(values.lng);
  if (lat.ok && lat.value !== undefined) body.lat = lat.value;
  if (lng.ok && lng.value !== undefined) body.lng = lng.value;
  const imageUrl = values.image_url.trim();
  if (imageUrl) {
    body.image_url = imageUrl;
    if (values.image_credit.trim()) body.image_credit = values.image_credit.trim();
    if (values.image_source_url.trim()) body.image_source_url = values.image_source_url.trim();
  }
  return body;
}

function sameTags(a: string[], b: string[]): boolean {
  return a.length === b.length && [...a].sort().join("|") === [...b].sort().join("|");
}

/**
 * 수정 폼 → PATCH /admin/spots/{id} 본문. 바뀐 칸만 담습니다.
 * 아무것도 바뀌지 않았으면 빈 객체를 돌려줍니다.
 */
export function patchBody(original: AdminSpot, values: SpotFormValues): SpotPatch {
  const changes: SpotPatch = {};
  const title = values.title.trim();
  const address = values.address.trim();
  const oneLiner = values.one_liner.trim();
  const overview = values.overview.trim();

  if (title !== original.title) changes.title = title;
  if (values.category !== original.category) changes.category = values.category;
  if (values.area !== original.area) changes.area = values.area;
  if (address !== (original.address ?? "")) changes.address = address;
  if (oneLiner !== (original.one_liner ?? "")) changes.one_liner = oneLiner;
  if (overview !== (original.overview ?? "")) changes.overview = overview;
  if (!sameTags(values.theme_tags, original.theme_tags)) changes.theme_tags = values.theme_tags;
  if (values.indoor !== original.indoor) changes.indoor = values.indoor;

  const lat = parseOptionalNumber(values.lat);
  if (lat.ok && lat.value !== undefined && lat.value !== original.lat) changes.lat = lat.value;
  const lng = parseOptionalNumber(values.lng);
  if (lng.ok && lng.value !== undefined && lng.value !== original.lng) changes.lng = lng.value;

  const imageUrl = values.image_url.trim();
  const credit = values.image_credit.trim();
  const sourceUrl = values.image_source_url.trim();
  const photoChanged = imageUrl !== "" && imageUrl !== (original.image_url ?? "");
  if (photoChanged) {
    changes.image_url = imageUrl;
    changes.image_credit = credit;
    changes.image_source_url = sourceUrl;
  } else if (imageUrl !== "") {
    if (credit !== (original.image_credit ?? "")) changes.image_credit = credit;
    if (sourceUrl !== (original.image_source_url ?? "")) changes.image_source_url = sourceUrl;
  }
  return changes;
}

/** FastAPI 오류 응답({ detail: string | list })에서 사람에게 보여 줄 문구를 뽑습니다. */
export function extractApiError(status: number, body: unknown): string {
  if (body && typeof body === "object" && "detail" in body) {
    const detail = (body as { detail: unknown }).detail;
    if (typeof detail === "string" && detail.trim()) return detail;
    if (Array.isArray(detail) && detail.length > 0) {
      const first = detail[0] as { loc?: unknown[]; msg?: string };
      const field = Array.isArray(first?.loc) ? String(first.loc[first.loc.length - 1] ?? "") : "";
      if (field === "title") return "이름(제목)을 올바르게 입력해 주세요.";
      if (field === "lat") return `위도는 제주 범위(${JEJU_LAT_MIN} ~ ${JEJU_LAT_MAX}) 안의 숫자여야 해요.`;
      if (field === "lng") return `경도는 제주 범위(${JEJU_LNG_MIN} ~ ${JEJU_LNG_MAX}) 안의 숫자여야 해요.`;
      if (typeof first?.msg === "string" && first.msg) return first.msg;
    }
  }
  if (status === 401) return "로그인이 필요하거나 만료되었어요. 다시 로그인해 주세요.";
  if (status === 403) return "관리자 권한이 없는 계정이에요.";
  if (status === 404) return "대상을 찾을 수 없어요.";
  return `요청을 처리하지 못했어요. (오류 ${status})`;
}
