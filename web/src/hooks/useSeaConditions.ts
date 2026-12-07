"use client";

// 오늘의 바다 신호등을 서버(/sea-conditions)에서 한 번 불러옵니다.
// 목록이 아니라 한 덩어리라 useFetched 대신 따로 둡니다. 실패해도 던지지 않고 data=null 로 알려,
// 화면은 '정보 없음 — 공식 안내 확인'으로 바뀝니다(안전하다고 넘겨짚지 않음).
import { useEffect, useState } from "react";
import { fetchSeaConditions } from "@/lib/api";
import type { SeaConditions } from "@/lib/sea-signal";
import type { LoadStatus } from "./useFetched";

export function useSeaConditions(): { status: LoadStatus; data: SeaConditions | null } {
  const [state, setState] = useState<{ status: LoadStatus; data: SeaConditions | null }>({ status: "loading", data: null });

  useEffect(() => {
    let alive = true;
    fetchSeaConditions()
      .then((data) => alive && setState({ status: "ok", data }))
      .catch(() => alive && setState({ status: "error", data: null }));
    return () => {
      alive = false;
    };
  }, []);

  return state;
}
