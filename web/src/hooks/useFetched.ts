"use client";

// 서버에서 목록을 한 번 불러와 상태(불러오는 중 · 됨 · 오류)와 함께 돌려줍니다.
// 서버가 꺼져 있어도 화면이 죽지 않게, 오류는 상태로만 알리고 던지지 않습니다.
// fetcher 는 lib/api.ts 의 함수처럼 바뀌지 않는 함수를 넘깁니다(바뀌면 다시 불러옵니다).
import { useEffect, useState } from "react";

export type LoadStatus = "loading" | "ok" | "error";

export function useFetched<T>(fetcher: () => Promise<T[]>): { status: LoadStatus; items: T[] } {
  const [state, setState] = useState<{ status: LoadStatus; items: T[] }>({ status: "loading", items: [] });

  useEffect(() => {
    let alive = true; // 화면이 먼저 닫히면 늦게 온 응답은 버립니다
    fetcher()
      .then((items) => alive && setState({ status: "ok", items }))
      .catch(() => alive && setState({ status: "error", items: [] }));
    return () => {
      alive = false;
    };
  }, [fetcher]);

  return state;
}
