// 시작 화면을 보여 줄지, 언제 걷을지. 판단은 lib/explorer-intro.ts 의 순수 함수에 맡깁니다.
"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { INTRO_LEAVE_MS, initialPhase, isStartKey, startPhase, type IntroPhase } from "@/lib/explorer-intro";

/** 시작 화면이 걷힌 뒤 키보드 초점을 옮길 곳 (ExplorerHome 의 큰 제목) */
export const INTRO_FOCUS_ID = "explorer-title";

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useExplorerIntro() {
  // 서버에서는 해시를 모르므로 빈 값 → 시작 화면. 브라우저에서 #구역 이 있으면 곧바로 건너뜁니다.
  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash, () => "");
  const [chosen, setChosen] = useState<IntroPhase | null>(null);
  const phase = chosen ?? initialPhase(hash);

  function start() {
    const next = startPhase(phase, prefersReducedMotion());
    if (next === phase) return;
    setChosen(next);
    if (next === "done") focusTitle();
  }

  // 나가는 움직임이 끝나면 시작 화면을 걷습니다.
  useEffect(() => {
    if (phase !== "leaving") return;
    const id = window.setTimeout(() => {
      setChosen("done");
      focusTitle();
    }, INTRO_LEAVE_MS);
    return () => window.clearTimeout(id);
  }, [phase]);

  // 시작 화면이 떠 있는 동안 뒤의 긴 페이지가 스크롤되지 않게 막습니다.
  useEffect(() => {
    if (phase === "done") return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = before;
    };
  }, [phase]);

  // 초점이 바탕에 있을 때도 Enter · Space 로 시작. (단추 위라면 단추가 스스로 처리하므로 건너뜀)
  useEffect(() => {
    if (phase !== "intro") return;
    function onKey(e: KeyboardEvent) {
      if (e.target !== document.body || !isStartKey(e.key)) return;
      e.preventDefault();
      setChosen(startPhase("intro", prefersReducedMotion()));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase]);

  return { phase, start };
}

function focusTitle() {
  // 걷힌 뒤 초점이 사라지지 않게, 화면 읽기 프로그램이 제목부터 읽도록 옮깁니다.
  window.requestAnimationFrame(() => document.getElementById(INTRO_FOCUS_ID)?.focus({ preventScroll: true }));
}
