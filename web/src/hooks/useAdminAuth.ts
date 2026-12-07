"use client";

// 관리자 화면의 로그인 토큰과 서버 확인 결과(/me: 관리자 여부 · 정지 여부)를 관리하는 훅.
import { useEffect, useState } from "react";
import { ApiError, errorMessage, fetchMe } from "@/lib/api";
import type { Me } from "@/lib/admin";
import {
  clearToken,
  googleLoginUrl,
  loadSavedToken,
  readTokenFromHash,
  saveToken,
  supabaseConfigured,
} from "@/lib/auth";

type MeState = {
  key: string;
  me: Me | null;
  error: string | null;
  status: number | null;
};

export function useAdminAuth() {
  const [tokenState, setTokenState] = useState<{ ready: boolean; token: string | null }>({
    ready: false,
    token: null,
  });
  const [meState, setMeState] = useState<MeState | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  // 브라우저에서만 URL 해시(#access_token=...) 또는 sessionStorage 의 토큰을 읽습니다.
  useEffect(() => {
    let alive = true;
    Promise.resolve().then(() => {
      if (!alive) return;
      const hashToken = readTokenFromHash(window.location.hash);
      if (hashToken) {
        saveToken(hashToken);
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
        setTokenState({ ready: true, token: hashToken });
        return;
      }
      setTokenState({ ready: true, token: loadSavedToken() });
    });
    return () => {
      alive = false;
    };
  }, []);

  const token = tokenState.token;
  const meKey = token ? `${token}#${reloadTick}` : null;

  useEffect(() => {
    if (!token || !meKey) return;
    let cancelled = false;
    fetchMe(token).then(
      (me) => !cancelled && setMeState({ key: meKey, me, error: null, status: 200 }),
      (err) => {
        if (cancelled) return;
        const status = err instanceof ApiError ? err.status : null;
        if (status === 401) {
          clearToken();
        }
        setMeState({ key: meKey, me: null, error: errorMessage(err), status });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [token, meKey]);

  const currentMe = meKey && meState?.key === meKey ? meState : null;
  const meLoading = Boolean(meKey && currentMe === null);

  function loginWithToken(rawToken: string) {
    const cleaned = rawToken.trim();
    if (!cleaned) return;
    saveToken(cleaned);
    setTokenState({ ready: true, token: cleaned });
    setReloadTick((n) => n + 1);
  }

  function signInWithGoogle() {
    const url = googleLoginUrl(window.location.origin, "/admin");
    if (url) window.location.assign(url);
  }

  function signOut() {
    clearToken();
    setTokenState({ ready: true, token: null });
    setMeState(null);
  }

  return {
    ready: tokenState.ready,
    supabaseConfigured,
    token,
    me: currentMe?.me ?? null,
    meLoading,
    meError: currentMe?.error ?? null,
    meStatus: currentMe?.status ?? null,
    loginWithToken,
    signInWithGoogle,
    signOut,
    reloadMe: () => setReloadTick((n) => n + 1),
  };
}
