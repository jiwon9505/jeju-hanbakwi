// 해녀 삼춘 '움직이는 그림 영상'의 시간 계산.
// 영상은 몇 개의 컷(장면)으로 나뉘고, 컷마다 길이(ms)가 있습니다.
// 화면 없이 테스트할 수 있게 상태(재생 중인지 등)는 여기 두지 않고, 숫자만 계산합니다.

/** 컷 하나의 기본 길이. 자막 한 줄을 천천히 읽을 시간입니다. */
export const SHOT_MS = 6500;

/** 컷 수만큼 같은 길이를 채운 목록 */
export function evenShots(count: number, shotMs = SHOT_MS): number[] {
  return Array.from({ length: Math.max(0, count) }, () => shotMs);
}

export function totalMs(shots: number[]): number {
  return shots.reduce((sum, ms) => sum + ms, 0);
}

/** index 번째 컷이 시작하는 시각 */
export function shotStart(shots: number[], index: number): number {
  const i = Math.min(Math.max(0, index), shots.length);
  return totalMs(shots.slice(0, i));
}

/** elapsed 시각에 보이는 컷. 끝난 뒤에도 마지막 컷을 보여 줍니다. */
export function shotAt(shots: number[], elapsed: number): number {
  if (shots.length === 0) return 0;
  let start = 0;
  for (let i = 0; i < shots.length; i++) {
    start += shots[i];
    if (elapsed < start) return i;
  }
  return shots.length - 1;
}

/** 0 ~ 1 사이 진행 정도(진행 막대 길이) */
export function progressOf(shots: number[], elapsed: number): number {
  const total = totalMs(shots);
  if (total <= 0) return 0;
  return Math.min(1, Math.max(0, elapsed / total));
}

/** 시간이 delta 만큼 흘렀을 때 새 시각과 끝났는지 */
export function advance(shots: number[], elapsed: number, delta: number): { elapsed: number; ended: boolean } {
  const total = totalMs(shots);
  const next = Math.max(0, elapsed) + Math.max(0, delta);
  return next >= total ? { elapsed: total, ended: true } : { elapsed: next, ended: false };
}

/**
 * 앞(+1) · 뒤(-1) 컷으로 건너뛴 시각. 컷의 처음으로만 옮겨서 그림의 움직임과 자막이 어긋나지 않게 합니다.
 * 뒤로 갈 때 지금 컷을 1초 넘게 봤으면 지금 컷의 처음으로 돌아갑니다(영상 플레이어들이 흔히 쓰는 방식).
 */
export function stepShot(shots: number[], elapsed: number, dir: 1 | -1): number {
  const now = shotAt(shots, elapsed);
  if (dir === 1) return shotStart(shots, Math.min(now + 1, shots.length - 1));
  const intoShot = elapsed - shotStart(shots, now);
  return shotStart(shots, intoShot > 1000 ? now : Math.max(0, now - 1));
}

/** 12500 → "0:12" */
export function formatClock(ms: number): string {
  const sec = Math.floor(Math.max(0, ms) / 1000);
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}
