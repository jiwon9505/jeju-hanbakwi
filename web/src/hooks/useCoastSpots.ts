"use client";

// 해안 명소를 서버에서 한 번 불러와 상태(불러오는 중 · 됨 · 오류)와 함께 돌려줍니다.
// 서버가 꺼져 있어도 화면이 죽지 않게, 오류는 상태로만 알리고 던지지 않습니다.
import { useEffect, useState } from "react";
import { fetchCoastSpots } from "@/lib/api";
import type { CoastSpot } from "@/lib/coast-spots";

export type LoadStatus = "loading" | "ok" | "error";

export function useCoastSpots(): { status: LoadStatus; spots: CoastSpot[] } {
  const [state, setState] = useState<{ status: LoadStatus; spots: CoastSpot[] }>({ status: "loading", spots: [] });

  useEffect(() => {
    let alive = true; // 화면이 먼저 닫히면 늦게 온 응답은 버립니다
    fetchCoastSpots()
      .then((spots) => alive && setState({ status: "ok", spots }))
      .catch(() => alive && setState({ status: "error", spots: [] }));
    return () => {
      alive = false;
    };
  }, []);

  return state;
}
