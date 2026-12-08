// 서버(api)를 부르는 곳. 화면과 hooks 는 fetch 를 직접 쓰지 않고 이 파일의 함수만 부릅니다.
// 주소와 응답 모양은 docs/api.md 를 따릅니다.
import {
  adminSpotsQuery,
  adminUsersQuery,
  extractApiError,
  type AdminSpot,
  type AdminSpotPage,
  type AdminUser,
  type AdminUserPage,
  type HiddenFilter,
  type Me,
  type SpotCreate,
  type SpotPatch,
} from "./admin";
import type { AdminAiPlanReply, AdminAiTarget } from "./adminAi";
import {
  adminCoastSpotsQuery,
  type AdminCoastSpot,
  type AdminCoastSpotPage,
  type CoastSpotCreate,
  type CoastSpotPatch,
} from "./adminCoast";
import type { ClosedSeasonList } from "./closed-season";
import type { CoastSpot } from "./coast-spots";
import type { KidTripPlan, KidTripRequest } from "./kid-trip";
import type { AgeKey } from "./age";
import type { Mission } from "./missions";
import type { SeaLifeStat } from "./sea-life";
import type { SeaConditions } from "./sea-signal";
import { spotsQuery, type Meta, type SpotList, type SpotsParams } from "./spots";

/** 서버 주소. .env.local 의 NEXT_PUBLIC_API_URL (비밀 값이 아니라 공개 주소입니다) */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/+$/, "");

/** 화면에 보여 줄 짧은 오류 문구를 뽑습니다. */
export function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return "서버와 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요.";
}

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

/** 선택지(테마 · 지역 · 분류) */
export async function fetchMeta(): Promise<Meta> {
  return getJson<Meta>("/meta");
}

/** 관광지 목록(검색 · 필터 · 커서 기반 페이지네이션) */
export async function fetchSpots(params: SpotsParams = {}): Promise<SpotList> {
  return getJson<SpotList>(`/spots${spotsQuery(params)}`);
}

/** 고른 나이대의 탐험 미션 전체 (26곳 × 2~3개라 한 번에 받고, 명소별로는 화면에서 고릅니다) */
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

// ---------------------------------------------------------------- 로그인 · 관리자

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function authRequest<T>(path: string, token: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const res = await fetch(`${API_URL}${path}`, { ...init, headers });
  if (!res.ok) {
    let body: unknown = null;
    try {
      body = await res.json();
    } catch {
      body = null;
    }
    throw new ApiError(res.status, extractApiError(res.status, body));
  }
  return (await res.json()) as T;
}

/** 로그인한 내 정보 + 관리자 여부(GET /me) */
export async function fetchMe(token: string): Promise<Me> {
  return authRequest<Me>("/me", token);
}

/** 관리자: 사용자 목록(검색 · 커서 페이징) */
export async function fetchAdminUsers(
  token: string,
  params: { q?: string; cursor?: number | null; size?: number } = {},
): Promise<AdminUserPage> {
  const page = await authRequest<{ items: AdminUser[]; next_cursor: number | null }>(
    `/admin/users${adminUsersQuery(params)}`,
    token,
  );
  return { ...page, size: params.size ?? 20 };
}

/** 관리자: 사용자 이용 정지 / 해제 */
export async function patchAdminUser(token: string, userId: string, suspended: boolean): Promise<AdminUser> {
  return authRequest<AdminUser>(`/admin/users/${userId}`, token, {
    method: "PATCH",
    body: JSON.stringify({ suspended }),
  });
}

/** 관리자: 여행지 목록(숨긴 곳 포함 · 검색 · 커서 페이징) */
export async function fetchAdminSpots(
  token: string,
  params: { q?: string; hidden?: HiddenFilter; cursor?: number | null; size?: number } = {},
): Promise<AdminSpotPage> {
  const page = await authRequest<{ items: AdminSpot[]; next_cursor: number | null; total: number | null }>(
    `/admin/spots${adminSpotsQuery(params)}`,
    token,
  );
  return { ...page, size: params.size ?? 20 };
}

/** 관리자: 새 여행지 추가 */
export async function createAdminSpot(token: string, body: SpotCreate): Promise<AdminSpot> {
  return authRequest<AdminSpot>("/admin/spots", token, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

/** 관리자: 여행지 부분 수정 · 숨김 / 다시 보이기 */
export async function patchAdminSpot(token: string, spotId: number, body: SpotPatch): Promise<AdminSpot> {
  return authRequest<AdminSpot>(`/admin/spots/${spotId}`, token, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

/** 관리자: 꼬마 탐험대 해안 명소 목록(숨긴 곳 포함 · 검색 · 커서 페이징) */
export async function fetchAdminCoastSpots(
  token: string,
  params: { q?: string; region?: string; kind?: string; hidden?: HiddenFilter; cursor?: string | null; size?: number } = {},
): Promise<AdminCoastSpotPage> {
  const page = await authRequest<{ items: AdminCoastSpot[]; next_cursor: string | null; total: number | null }>(
    `/admin/coast-spots${adminCoastSpotsQuery(params)}`,
    token,
  );
  return { ...page, size: params.size ?? 20 };
}

/** 관리자: 새 해안 명소 추가 */
export async function createAdminCoastSpot(token: string, body: CoastSpotCreate): Promise<AdminCoastSpot> {
  return authRequest<AdminCoastSpot>("/admin/coast-spots", token, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

/** 관리자: 해안 명소 부분 수정 · 숨김 / 다시 보이기 */
export async function patchAdminCoastSpot(
  token: string,
  spotId: string,
  body: CoastSpotPatch,
): Promise<AdminCoastSpot> {
  return authRequest<AdminCoastSpot>(`/admin/coast-spots/${spotId}`, token, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

/** 관리자 AI 비서: 자연어 명령 → 추가 · 수정 · 숨김 초안 생성 (POST /admin/ai/plan) */
export async function requestAdminAiPlan(
  token: string,
  body: { instruction: string; target: AdminAiTarget },
  geminiKey?: string,
): Promise<AdminAiPlanReply> {
  const headers: Record<string, string> = {};
  if (geminiKey?.trim()) {
    headers["X-Gemini-Key"] = geminiKey.trim();
  }
  return authRequest<AdminAiPlanReply>("/admin/ai/plan", token, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
}
