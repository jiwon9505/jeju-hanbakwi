// 서버(api)를 부르는 곳. 화면과 hooks 는 fetch 를 직접 쓰지 않고 이 파일의 함수만 부릅니다.
// 주소와 응답 모양은 docs/api.md 를 따릅니다.
import type { ClosedSeasonList } from "./closed-season";
import type { CoastSpot } from "./coast-spots";
import type { KidTripPlan, KidTripRequest } from "./kid-trip";
import type { AgeKey } from "./age";
import type { Mission } from "./missions";
import type { SeaLifeStat } from "./sea-life";
import type { SeaConditions } from "./sea-signal";

/** 서버 주소. .env.local 의 NEXT_PUBLIC_API_URL (비밀 값이 아니라 공개 주소입니다) */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/+$/, "");

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`);
  if (!res.ok) throw new Error(`서버 응답 ${res.status}: ${path}`);
  return (await res.json()) as T;
}

/** 마을어장 생물 조사 요약 32칸 (분류 × 권역 × 계절, 한 번에 받습니다) */
export async function fetchSeaLife(): Promise<SeaLifeStat[]> {
  const body = await getJson<{ items: SeaLifeStat[]; total: number }>("/sea-life");
  return body.items;
}

/** 금어기 목록과 법령 이름 · 주소 (바닷속 친구 퀴즈, 11줄 남짓이라 한 번에 받습니다) */
export async function fetchClosedSeasons(): Promise<ClosedSeasonList> {
  const body = await getJson<ClosedSeasonList & { total: number }>("/closed-seasons");
  return { items: body.items, law: body.law, source_url: body.source_url };
}

/** 오늘의 바다 신호등: 권역 4곳의 파고 · 바람 · 비 (Open-Meteo, 서버가 30분씩 저장) */
export async function fetchSeaConditions(): Promise<SeaConditions> {
  return getJson<SeaConditions>("/sea-conditions");
}

/** 꼬마 탐험대 해안 명소 전체 (20곳 남짓이라 한 번에 받습니다) */
export async function fetchCoastSpots(): Promise<CoastSpot[]> {
  const body = await getJson<{ items: CoastSpot[]; total: number }>("/coast-spots");
  return body.items;
}

/** 고른 나이대의 탐험 미션 전체 (22곳 × 2~3개라 한 번에 받고, 명소별로는 화면에서 고릅니다) */
export async function fetchMissions(age: AgeKey): Promise<Mission[]> {
  const body = await getJson<{ items: Mission[]; total: number }>(`/missions?age=${age}`);
  return body.items;
}

/** 바당이 플래너: 해안 명소로 아이와 다닐 1~3일 일정 (POST /kid-trip/plan, 규칙 방식) */
export async function planKidTrip(body: KidTripRequest): Promise<KidTripPlan> {
  const res = await fetch(`${API_URL}/kid-trip/plan`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`서버 응답 ${res.status}: /kid-trip/plan`);
  return (await res.json()) as KidTripPlan;
}
