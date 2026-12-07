"use client";

// 고른 나이대의 미션을 서버(/missions?age=)에서 불러옵니다. 나이대가 바뀌면 다시 불러와요.
// 실패해도 던지지 않고 status 로만 알려, 명소 카드는 그대로 보입니다.
import { useCallback, useEffect, useState } from "react";
import { fetchMissions } from "@/lib/api";
import type { AgeKey } from "@/lib/age";
import type { Mission } from "@/lib/missions";
import type { LoadStatus } from "./useFetched";

export function useMissions(age: AgeKey | null): { status: LoadStatus; items: Mission[]; retry: () => void } {
  const [state, setState] = useState<{ age: AgeKey | null; status: LoadStatus; items: Mission[] }>({ age: null, status: "loading", items: [] });
  const [tries, setTries] = useState(0); // '다시 불러오기'를 누를 때마다 하나씩 — 같은 나이대로 한 번 더 불러요

  useEffect(() => {
    if (!age) return;
    let alive = true;
    fetchMissions(age)
      .then((items) => alive && setState({ age, status: "ok", items }))
      .catch(() => alive && setState({ age, status: "error", items: [] }));
    return () => {
      alive = false;
    };
  }, [age, tries]);

  const retry = useCallback(() => {
    setState({ age, status: "loading", items: [] });
    setTries((n) => n + 1);
  }, [age]);

  // 나이대를 바꾼 직후에는 예전 나이대 미션 대신 '불러오는 중'
  return state.age === age ? { ...state, retry } : { status: "loading", items: [], retry };
}
