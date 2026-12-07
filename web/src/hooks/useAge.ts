"use client";

// 고른 나이대를 기기에 기억합니다. 저장된 값이 없으면 처음 한 번 고르는 창(asking)을 띄워요.
// 서버에서 그린 첫 화면과 어긋나지 않게, 저장된 값은 화면이 뜬 뒤(useEffect)에 읽습니다.
import { useCallback, useEffect, useState } from "react";
import { readAge, saveAge, type AgeKey } from "@/lib/age";

/** 저장소를 막은 브라우저는 localStorage 를 읽기만 해도 오류가 나서 한 번 감쌉니다 */
function deviceStore(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function useAge() {
  const [age, setAgeState] = useState<AgeKey | null>(null);
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    const saved = readAge(deviceStore());
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 기기 저장소는 화면이 뜬 뒤에만 읽을 수 있어요
    if (saved) setAgeState(saved);
    else setAsking(true);
  }, []);

  // 창의 초점 효과가 그릴 때마다 다시 돌지 않게 함수를 한 번만 만듭니다
  const choose = useCallback((next: AgeKey) => {
    saveAge(deviceStore(), next);
    setAgeState(next);
    setAsking(false);
  }, []);
  const open = useCallback(() => setAsking(true), []);
  const close = useCallback(() => setAsking(false), []);

  return { age, asking, choose, open, close };
}
