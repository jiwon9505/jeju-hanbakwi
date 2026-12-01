"use client";

// 해안 명소를 서버(/coast-spots)에서 불러옵니다.
import { useFetched } from "./useFetched";
import { fetchCoastSpots } from "@/lib/api";

export type { LoadStatus } from "./useFetched";

export function useCoastSpots() {
  const { status, items } = useFetched(fetchCoastSpots);
  return { status, spots: items };
}
