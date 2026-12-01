"use client";

// 금어기 목록(서버 /closed-seasons)과 법령 이름 · 주소를 함께 불러옵니다.
// useFetched 는 '목록'을 받으므로, 응답 하나를 [응답] 으로 감싸 넘기고 여기서 꺼냅니다.
import { useFetched } from "./useFetched";
import { fetchClosedSeasons } from "@/lib/api";

async function fetchAsList() {
  return [await fetchClosedSeasons()];
}

export function useClosedSeasons() {
  const { status, items } = useFetched(fetchAsList);
  return { status, data: items[0] ?? null };
}
