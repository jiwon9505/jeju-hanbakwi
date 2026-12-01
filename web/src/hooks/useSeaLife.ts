"use client";

// 마을어장 생물 조사 요약을 서버(/sea-life)에서 불러옵니다.
import { useFetched } from "./useFetched";
import { fetchSeaLife } from "@/lib/api";

export function useSeaLife() {
  return useFetched(fetchSeaLife);
}
