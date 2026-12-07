"use client";

// 탐험 수첩 진행을 여러 화면(미션 · 낱말 카드 · 금어기 퀴즈 · 수첩)이 함께 봅니다.
// 기기 저장소(localStorage)를 한 곳에서만 읽고 쓰고, 바뀌면 보고 있는 화면에 알려요.
// 서버에서 그린 첫 화면은 늘 빈 수첩이라, 저장된 값은 화면이 뜬 뒤에 나타납니다.
import { useSyncExternalStore } from "react";
import { EMPTY_PROGRESS, readProgress, saveProgress, type Progress } from "@/lib/progress";

function deviceStore(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

let current: Progress | null = null;
const listeners = new Set<() => void>();

function snapshot(): Progress {
  if (!current) current = readProgress(deviceStore());
  return current;
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** 계산은 lib/progress.ts 의 순수 함수로: update(p => stampMission(p, ...)) */
export function updateProgress(change: (p: Progress) => Progress): void {
  const next = change(snapshot());
  if (next === current) return;
  current = next;
  saveProgress(deviceStore(), next);
  listeners.forEach((fn) => fn());
}

export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, snapshot, () => EMPTY_PROGRESS);
}
