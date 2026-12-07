// 커서로 나눠 받는 목록("더 보기")을 다루는 순수 함수입니다. 탐색 · 관리자 화면이 함께 씁니다.
// React 와 무관해서 화면 없이 테스트할 수 있습니다(cursorList.test.ts).
import type { CursorPage, CursorValue } from "./spots";

/** 목록에 들어가는 줄은 모두 id 가 있습니다(관광지는 숫자, 해안 명소 · 사용자는 글자). */
type WithId = { id: number | string };

/**
 * 화면이 들고 있는 목록 상태.
 * - key: 어떤 필터로 받은 목록인지. 필터가 바뀌면 key 도 바뀝니다.
 * - nextCursor: 다음 묶음을 받을 때 cursor 로 돌려보낼 값(숫자 또는 "C005" 같은 글자). null 이면 끝(= "더 보기"를 숨김).
 * - total: 전체 개수. 첫 묶음에서만 오므로 그 값을 기억해 둡니다(모르면 null).
 */
export type CursorList<T, C extends CursorValue = number> = {
  key: string;
  items: T[];
  nextCursor: C | null;
  total: number | null;
  error: string | null;
};

type Page<T, C extends CursorValue = number> = CursorPage<T, C> & { total?: number | null };

/** 첫 묶음으로 새 목록을 만듭니다. */
export function firstPage<T, C extends CursorValue = number>(key: string, page: Page<T, C>): CursorList<T, C> {
  return { key, items: page.items, nextCursor: page.next_cursor, total: page.total ?? null, error: null };
}

/** 첫 묶음부터 실패했을 때의 목록(빈 목록 + 오류 문구). */
export function failedFirstPage<T, C extends CursorValue = number>(key: string, error: string): CursorList<T, C> {
  return { key, items: [], nextCursor: null, total: null, error };
}

/**
 * "더 보기"로 받은 다음 묶음(page)을 prev 뒤에 이어 붙입니다.
 * - 응답을 기다리는 사이 필터가 바뀌었다면(key 불일치) 늦게 온 응답을 버립니다.
 * - 같은 id 가 이미 있으면 중복을 걸러 냅니다.
 */
export function appendPage<T extends WithId, C extends CursorValue = number>(
  prev: CursorList<T, C> | null,
  requestKey: string,
  page: Page<T, C>,
): CursorList<T, C> | null {
  if (!prev || prev.key !== requestKey) return prev;
  const seen = new Set(prev.items.map((item) => item.id));
  const fresh = page.items.filter((item) => !seen.has(item.id));
  return {
    ...prev,
    items: [...prev.items, ...fresh],
    nextCursor: page.next_cursor,
    // 이어지는 묶음의 total 은 null 이라 첫 묶음의 값을 유지합니다.
    total: prev.total ?? page.total ?? null,
    error: null,
  };
}

/** "더 보기"가 실패했을 때: 이미 받아 둔 목록은 그대로 두고 오류 문구만 붙입니다. */
export function withError<T, C extends CursorValue = number>(
  prev: CursorList<T, C> | null,
  requestKey: string,
  error: string,
): CursorList<T, C> | null {
  if (!prev || prev.key !== requestKey) return prev;
  return { ...prev, error };
}

/** 한 줄을 목록에서 뺍니다. 커서는 마지막 줄 번호라 앞이 빠져도 다음 묶음은 어긋나지 않습니다. */
export function removeItem<T extends WithId, C extends CursorValue = number>(
  prev: CursorList<T, C> | null,
  id: T["id"],
): CursorList<T, C> | null {
  if (!prev || !prev.items.some((item) => item.id === id)) return prev;
  return {
    ...prev,
    items: prev.items.filter((item) => item.id !== id),
    total: prev.total === null ? null : Math.max(0, prev.total - 1),
  };
}

/** 같은 id 의 줄만 새 값으로 바꿉니다. 목록 전체를 다시 받지 않아 스크롤이 유지됩니다. */
export function replaceItem<T extends WithId, C extends CursorValue = number>(
  prev: CursorList<T, C> | null,
  next: T,
): CursorList<T, C> | null {
  if (!prev) return prev;
  return { ...prev, items: prev.items.map((item) => (item.id === next.id ? next : item)) };
}

/** 새로 만든 줄을 맨 앞에 넣습니다. 나중에 같은 줄이 묶음으로 오면 appendPage 가 걸러 냅니다. */
export function prependItem<T extends WithId, C extends CursorValue = number>(
  prev: CursorList<T, C> | null,
  item: T,
): CursorList<T, C> | null {
  if (!prev) return prev;
  return { ...prev, items: [item, ...prev.items], total: prev.total === null ? null : prev.total + 1 };
}
