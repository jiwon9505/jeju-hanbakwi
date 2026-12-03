// 바닷가 쓰레기 줍기 게임의 규칙(순수 함수). 화면(BeachCleanupGame) 없이 테스트합니다.
// 쓰레기는 눌러서 줍고, 바다 친구(꽃게 · 구쟁기 · 불가사리)는 건드리지 않아요. 시간 제한은 없어요.

export type TrashKind = "bottle" | "bag" | "can" | "net" | "foam";
export type FriendKind = "crab" | "shell" | "star";
export type ItemKind = TrashKind | FriendKind;

export const TRASH_KINDS: TrashKind[] = ["bottle", "bag", "can", "net", "foam"];
export const FRIEND_KINDS: FriendKind[] = ["crab", "shell", "star"];

export function isTrash(kind: ItemKind): kind is TrashKind {
  return (TRASH_KINDS as string[]).includes(kind);
}

export interface BeachItem {
  id: number;
  kind: ItemKind;
  /** 모래밭 안의 위치(%) — 왼쪽 위가 0 */
  x: number;
  y: number;
  /** 살짝 기울기(도) */
  tilt: number;
}

export interface RoundState {
  items: BeachItem[];
  picked: number[];
  mistakes: number;
  /** 마지막으로 누른 결과 — 화면의 말풍선 · 소리 */
  last: "none" | "trash" | "friend" | "done";
}

/** 같은 seed 면 늘 같은 배치(서버와 브라우저 그림이 같아야 해서 무작위 대신 씨앗 수를 씁니다) */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 물건끼리 너무 붙지 않게 하는 거리(%) */
export const MIN_GAP = 14;
const AREA = { x0: 8, x1: 92, y0: 36, y1: 88 };

/** 한 판 만들기: 쓰레기 trash 개 + 바다 친구 friends 개를 모래밭에 흩어 놓아요. */
export function makeRound(seed: number, trash = 8, friends = 4): RoundState {
  const r = rng(seed);
  const kinds: ItemKind[] = [
    ...Array.from({ length: trash }, (_, i) => TRASH_KINDS[i % TRASH_KINDS.length]),
    ...Array.from({ length: friends }, (_, i) => FRIEND_KINDS[i % FRIEND_KINDS.length]),
  ];
  const items: BeachItem[] = [];
  kinds.forEach((kind, id) => {
    let best = { x: 50, y: 60 };
    let bestGap = -1;
    // 여러 자리를 뽑아 보고 이미 놓인 물건과 가장 멀리 떨어진 자리를 골라요
    for (let tries = 0; tries < 40; tries++) {
      const x = AREA.x0 + r() * (AREA.x1 - AREA.x0);
      const y = AREA.y0 + r() * (AREA.y1 - AREA.y0);
      const gap = items.reduce((m, it) => Math.min(m, Math.hypot(it.x - x, (it.y - y) * 1.3)), Infinity);
      if (gap > bestGap) {
        best = { x, y };
        bestGap = gap;
      }
      if (gap >= MIN_GAP) break;
    }
    items.push({ id, kind, x: Math.round(best.x * 10) / 10, y: Math.round(best.y * 10) / 10, tilt: Math.round((r() - 0.5) * 40) });
  });
  return { items, picked: [], mistakes: 0, last: "none" };
}

export function trashCount(state: RoundState): number {
  return state.items.filter((it) => isTrash(it.kind)).length;
}

export function isCleared(state: RoundState): boolean {
  return state.picked.length === trashCount(state);
}

/** 물건 하나를 눌렀을 때 — 쓰레기면 줍고, 바다 친구면 '건드렸어요' 하나 더하기. 이미 주웠거나 끝난 판은 그대로 */
export function tap(state: RoundState, id: number): RoundState {
  const item = state.items.find((it) => it.id === id);
  if (!item || isCleared(state) || state.picked.includes(id)) return state;
  if (!isTrash(item.kind)) return { ...state, mistakes: state.mistakes + 1, last: "friend" };
  const next = { ...state, picked: [...state.picked, id], last: "trash" as const };
  return isCleared(next) ? { ...next, last: "done" } : next;
}

/** 별 셋: 바다 친구를 한 번도 안 건드리면 3, 두 번까지 2, 그보다 많으면 1 */
export function starsFor(mistakes: number): 1 | 2 | 3 {
  if (mistakes === 0) return 3;
  if (mistakes <= 2) return 2;
  return 1;
}

/** 바닷가 미션 체크리스트: '{n} / {total} 체크' 틀에 숫자를 넣고, 다 체크했는지 알려 줘요 */
export function checklistProgress(template: string, checked: readonly boolean[]): { text: string; done: boolean } {
  const n = checked.filter(Boolean).length;
  return { text: template.replace("{n}", String(n)).replace("{total}", String(checked.length)), done: checked.length > 0 && n === checked.length };
}
