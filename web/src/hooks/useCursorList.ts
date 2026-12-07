"use client";

// 커서로 나눠 받는 목록의 공통 상태(첫 묶음 · 더 보기 · 다시 불러오기 · 한 줄 고치기/빼기)를 맡는 훅.
// 목록을 합치는 계산은 lib/cursorList.ts 의 순수 함수가 하고, 여기서는 "언제 부를지"만 정합니다.
import { useEffect, useRef, useState } from "react";
import { errorMessage } from "@/lib/api";
import {
  appendPage,
  failedFirstPage,
  firstPage,
  prependItem,
  removeItem,
  replaceItem,
  withError,
  type CursorList,
} from "@/lib/cursorList";
import type { CursorPage, CursorValue } from "@/lib/spots";

type WithId = { id: number | string };

/**
 * filterKey: 필터를 글자로 만든 값. 바뀌면 커서를 버리고 처음부터 다시 받습니다.
 * fetchPage: cursor(처음에는 null)를 받아 한 묶음을 돌려주는 함수. useCallback 으로 감싸서 넘겨 주세요.
 */
export function useCursorList<T extends WithId, C extends CursorValue = number>(
  filterKey: string,
  fetchPage: (cursor: C | null) => Promise<CursorPage<T, C> & { total?: number | null }>,
) {
  const [list, setList] = useState<CursorList<T, C> | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [moreBusy, setMoreBusy] = useState(false);
  // 빠른 두 번 누름이 같은 프레임 안에 들어와도 두 번째 요청이 나가지 않게 즉시 막습니다.
  const loadingKeyRef = useRef<string | null>(null);
  // "다시 시도"를 눌렀을 때도 key 가 바뀌어야 "불러오는 중"이 보이고, 예전 "더 보기" 응답도 버려집니다.
  const key = `${filterKey}#${reloadTick}`;

  useEffect(() => {
    let cancelled = false;
    fetchPage(null).then(
      (page) => !cancelled && setList(firstPage(key, page)),
      (e) => !cancelled && setList(failedFirstPage<T, C>(key, errorMessage(e))),
    );
    return () => {
      cancelled = true;
      loadingKeyRef.current = null;
      setMoreBusy(false);
    };
  }, [key, fetchPage]);

  // 지금 key 에 대한 목록만 보여 줍니다. 필터가 막 바뀌어 아직 안 왔으면 null(= 불러오는 중)
  const current = list !== null && list.key === key ? list : null;

  /** "더 보기": next_cursor 로 다음 묶음을 받아 뒤에 붙입니다. */
  async function loadMore() {
    if (!current || current.nextCursor === null || loadingKeyRef.current === current.key) return;
    const requestKey = current.key;
    loadingKeyRef.current = requestKey;
    setMoreBusy(true);
    try {
      const page = await fetchPage(current.nextCursor);
      setList((prev) => appendPage(prev, requestKey, page));
    } catch (e) {
      setList((prev) => withError(prev, requestKey, errorMessage(e)));
    } finally {
      if (loadingKeyRef.current === requestKey) {
        loadingKeyRef.current = null;
        setMoreBusy(false);
      }
    }
  }

  return {
    /** null 이면 첫 묶음을 불러오는 중 */
    list: current,
    /** "더 보기" 단추를 보일지(next_cursor 가 null 이면 숨김) */
    hasMore: current !== null && current.nextCursor !== null,
    moreBusy,
    loadMore,
    reload: () => setReloadTick((n) => n + 1),
    remove: (id: T["id"]) => setList((prev) => removeItem(prev, id)),
    replace: (item: T) => setList((prev) => replaceItem(prev, item)),
    prepend: (item: T) => setList((prev) => prependItem(prev, item)),
  };
}
