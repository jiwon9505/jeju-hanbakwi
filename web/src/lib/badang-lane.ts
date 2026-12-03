// 걸어 다니는 바당이가 누르는 곳(단추 · 링크 · 입력 칸)을 가리지 않게, 화면 아래 '길'을 칸으로 나눠
// 비어 있는 칸으로만 옮겨 가요. 어느 칸이 비었는지는 화면에서(hooks/useBadangDodge) 재고, 고르는 계산만 여기.

/** 길에 놓을 칸 수 — 칸 사이 간격이 step 이 되게 */
export function laneSlots(laneWidth: number, step: number): number {
  return Math.max(1, Math.floor(laneWidth / step) + 1);
}

/**
 * 다음에 갈 칸을 골라요.
 * - 빈 칸이 하나도 없으면 null(잠깐 아래로 숨어요).
 * - 지금 칸 가까이(±reach)에 빈 칸이 있으면 그중 하나로 — 걸어 다니는 느낌을 지키려고.
 * - 가까이 없으면 가장 가까운 빈 칸으로.
 */
export function pickSlot(free: boolean[], current: number, rand: () => number = Math.random, reach = 4): number | null {
  const open = free.flatMap((ok, i) => (ok ? [i] : []));
  if (open.length === 0) return null;
  const near = open.filter((i) => i !== current && Math.abs(i - current) <= reach);
  if (near.length > 0) return near[Math.floor(rand() * near.length) % near.length];
  if (free[current]) return current;
  return open.reduce((best, i) => (Math.abs(i - current) < Math.abs(best - current) ? i : best), open[0]);
}
