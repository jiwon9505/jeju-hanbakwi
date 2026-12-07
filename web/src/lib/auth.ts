// 로그인 토큰 관리(구글 OAuth 리디렉션 또는 로컬 개발 토큰).
// Supabase 는 화면에서 로그인에만 쓰고, 데이터는 모두 우리 서버(api/)로만 부릅니다.

const TOKEN_STORAGE_KEY = "jeju_admin_access_token";

export const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

/** Supabase 구글 로그인 주소를 만듭니다. */
export function googleLoginUrl(origin: string, nextPath: string = "/admin"): string | null {
  if (!supabaseConfigured) return null;
  const redirectTo = encodeURIComponent(`${origin}${nextPath}`);
  return `${SUPABASE_URL}/auth/v1/authorize?provider=google&redirect_to=${redirectTo}`;
}

/** OAuth 로 돌아온 URL 해시(#access_token=...&...)에서 액세스 토큰만 뽑습니다. */
export function readTokenFromHash(hash: string): string | null {
  const raw = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!raw) return null;
  const params = new URLSearchParams(raw);
  const token = params.get("access_token")?.trim();
  return token || null;
}

export function loadSavedToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function saveToken(token: string): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
    // 개인정보 보호 모드 등에서 저장이 막혀도 메모리의 토큰으로 동작합니다.
  }
}

export function clearToken(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // 무시
  }
}
