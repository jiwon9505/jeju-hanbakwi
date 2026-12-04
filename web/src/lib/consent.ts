// 개인정보 수집·이용 동의 — 동의했는지 브라우저에 기억하는 순수 함수들.
// 왜 버전을 적나: 처리방침 내용이 바뀌면(CONSENT_VERSION 을 올리면) 예전 동의는 무효로 보고 다시 받기 위해서예요.
export const CONSENT_VERSION = "2026-12-04";
const KEY = "kkoma-consent";

export interface ConsentRecord {
  version: string;
  agreedAt: string; // 동의한 시각(ISO)
  guardian: boolean; // 만 14세 미만이라 보호자와 함께 동의했는지
}

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function readConsent(store: Store | null): ConsentRecord | null {
  try {
    const raw = store?.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<ConsentRecord>;
    if (v.version !== CONSENT_VERSION || typeof v.agreedAt !== "string") return null;
    return { version: v.version, agreedAt: v.agreedAt, guardian: v.guardian === true };
  } catch {
    return null; // 깨진 값 · 저장소 막힘 → 동의하지 않은 것으로
  }
}

export function saveConsent(store: Store | null, guardian: boolean, now = new Date()): ConsentRecord {
  const rec: ConsentRecord = { version: CONSENT_VERSION, agreedAt: now.toISOString(), guardian };
  try {
    store?.setItem(KEY, JSON.stringify(rec));
  } catch {
    // 저장이 막혀도 이번 한 번은 진행해요(다음에 다시 물어봐요)
  }
  return rec;
}

export function withdrawConsent(store: Store | null): void {
  try {
    store?.removeItem(KEY);
  } catch {
    // 저장소가 막혀 있으면 지울 것도 없어요
  }
}

/** 필수 칸을 모두 체크했을 때만 동의로 인정 */
export function canAgree(checks: { collect: boolean; age: boolean }): boolean {
  return checks.collect && checks.age;
}
