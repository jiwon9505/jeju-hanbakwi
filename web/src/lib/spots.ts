// 관광지 목록 조회(/spots)의 자료 모양과 쿼리 · 필터 계산(순수 함수).
// React 와 무관해서 화면 없이 테스트할 수 있습니다(spots.test.ts).

export type Spot = {
  id: number;
  title: string;
  category: string;
  area: string;
  address: string;
  lat: number | null;
  lng: number | null;
  image_url: string | null;
  image_credit: string | null;
  image_source_url: string | null;
  overview: string;
  one_liner: string;
  theme_tags: string[];
  indoor: boolean;
};

export type Meta = {
  themes: string[];
  areas: string[];
  categories: string[];
  regions: string[];
  kinds: string[];
};

export type CursorValue = number | string;

export type CursorPage<T, C extends CursorValue = number> = {
  items: T[];
  next_cursor: C | null;
  size: number;
};

export type SpotList = CursorPage<Spot> & {
  total: number | null;
};

export type SpotsParams = {
  q?: string;
  theme?: string;
  area?: string;
  category?: string;
  indoor?: boolean;
  cursor?: number | null;
  size?: number;
};

export type ExploreState = {
  q: string;
  theme: string;
  area: string;
  category: string;
  indoorText: string; // "true" | "false" | ""
  size: number;
  filters: SpotsParams;
};

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 50;

/** 빈 값(undefined · null · "")을 뺀 쿼리 문자열(?a=1&b=2)을 만듭니다. */
export function buildQuery(values: Record<string, string | number | boolean | null | undefined>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined || value === null || value === "") continue;
    params.set(key, String(value));
  }
  const text = params.toString();
  return text ? `?${text}` : "";
}

/**
 * GET /spots 에 붙일 쿼리 문자열을 만듭니다.
 * - 처음 요청에서는 cursor 를 넣지 않습니다(null · undefined 는 빠집니다).
 * - 이어지는 요청에는 같은 검색어 · 필터와 함께 받은 next_cursor 를 그대로 붙입니다.
 */
export function spotsQuery(params: SpotsParams): string {
  return buildQuery({
    q: params.q?.trim() || undefined,
    theme: params.theme || undefined,
    area: params.area || undefined,
    category: params.category || undefined,
    indoor: params.indoor,
    cursor: params.cursor,
    size: params.size,
  });
}

type QueryReader = { get(name: string): string | null };

/** URL 쿼리의 size 값을 1~50 사이 정수로 읽습니다. 없거나 잘못되면 기본값(20). */
export function parsePageSize(raw: string | null): number {
  if (!raw) return DEFAULT_PAGE_SIZE;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > MAX_PAGE_SIZE) return DEFAULT_PAGE_SIZE;
  return parsed;
}

/** 주소 쿼리(?q=&theme=&area=&category=&indoor=&size=) → 화면 상태 */
export function parseExploreQuery(params: QueryReader): ExploreState {
  const q = params.get("q") ?? "";
  const theme = params.get("theme") ?? "";
  const area = params.get("area") ?? "";
  const category = params.get("category") ?? "";
  const indoorText = params.get("indoor") ?? "";
  const size = parsePageSize(params.get("size"));
  return {
    q,
    theme,
    area,
    category,
    indoorText,
    size,
    filters: {
      q: q || undefined,
      theme: theme || undefined,
      area: area || undefined,
      category: category || undefined,
      indoor: indoorText === "" ? undefined : indoorText === "true",
    },
  };
}

/** 현재 상태에서 changes 만 바꾼 다음 주소를 만듭니다. 빈 글자("")는 주소에서 빠집니다. */
export function exploreHref(pathname: string, state: ExploreState, changes: Record<string, string>): string {
  const next = {
    q: state.q,
    theme: state.theme,
    area: state.area,
    category: state.category,
    indoor: state.indoorText,
    size: state.size === DEFAULT_PAGE_SIZE ? "" : String(state.size),
    ...changes,
  };
  return `${pathname}${buildQuery(next)}`;
}

/** 걸려 있는 검색어 · 필터가 하나라도 있는지("필터 지우기" 단추 표시용). */
export function hasActiveFilter(filters: SpotsParams): boolean {
  return Boolean(filters.q || filters.theme || filters.area || filters.category || filters.indoor !== undefined);
}

/** 필터와 size 가 바뀌었는지 비교하는 열쇠. 바뀌면 커서를 버리고 처음부터 다시 받습니다. */
export function filtersKey(filters: SpotsParams, size: number = DEFAULT_PAGE_SIZE): string {
  return spotsQuery({ ...filters, cursor: undefined, size });
}
