// 바닷가 쓰레기 줍기 게임의 그림들(직접 그림): 쓰레기 다섯 가지 + 바다 친구 셋.
// 모두 64 × 64 칸에 굵은 검은 테두리 + kid-* 색. 바다 친구는 웃는 얼굴이라 쓰레기와 한눈에 구별돼요.
import type { ItemKind } from "@/lib/beach-game";

const INK = "var(--color-kid-ink)";
const LINE = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;

function Bottle() {
  return (
    <>
      <rect x="22" y="6" width="20" height="8" rx="2" fill="var(--color-kid-blue)" {...LINE} />
      <path d="M24 14 H40 L44 24 V54 Q44 58 40 58 H24 Q20 58 20 54 V24 Z" fill="#d6f1ff" {...LINE} />
      <rect x="20" y="32" width="24" height="10" fill="#fff" {...LINE} strokeWidth={2} />
      <path d="M26 20 V28" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </>
  );
}

function Bag() {
  return (
    <>
      <path d="M18 18 Q16 8 24 10 M46 18 Q48 8 40 10" fill="none" {...LINE} />
      <path d="M12 20 H52 L48 54 Q46 58 40 58 H24 Q18 58 16 54 Z" fill="#fff" {...LINE} />
      <path d="M22 30 Q30 36 26 46 M38 28 Q34 38 42 48" fill="none" stroke={INK} strokeWidth="1.8" opacity="0.5" />
    </>
  );
}

function Can() {
  return (
    <g transform="rotate(-20 32 32)">
      <rect x="20" y="12" width="24" height="42" rx="4" fill="var(--color-kid-red)" {...LINE} />
      <ellipse cx="32" cy="13" rx="12" ry="4" fill="#d9dde3" {...LINE} />
      <path d="M20 30 H44" stroke="#fff" strokeWidth="5" />
      <path d="M38 18 V48" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
    </g>
  );
}

function Net() {
  // 폐그물: 엉킨 초록 줄 + 매듭
  return (
    <>
      <path d="M8 40 Q20 14 34 30 T58 22 M10 24 Q26 48 40 34 T56 50 M16 52 Q30 20 48 44" fill="none" stroke="#2e9b5f" strokeWidth="4" strokeLinecap="round" />
      <path d="M8 40 Q20 14 34 30 T58 22 M10 24 Q26 48 40 34 T56 50 M16 52 Q30 20 48 44" fill="none" stroke={INK} strokeWidth="1.2" opacity="0.6" />
      <circle cx="24" cy="30" r="3.5" fill="var(--color-kid-yellow)" {...LINE} strokeWidth={2} />
      <circle cx="40" cy="38" r="3.5" fill="var(--color-kid-yellow)" {...LINE} strokeWidth={2} />
    </>
  );
}

function Foam() {
  // 스티로폼 조각
  return (
    <>
      <path d="M12 22 L40 14 L54 24 L50 48 L22 54 L10 42 Z" fill="#fff" {...LINE} />
      {[[22, 28], [34, 24], [44, 32], [26, 42], [38, 44]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="2" fill="#c9ced6" />
      ))}
    </>
  );
}

function Face({ y = 34 }: { y?: number }) {
  return (
    <>
      <circle cx="26" cy={y} r="3" fill={INK} />
      <circle cx="38" cy={y} r="3" fill={INK} />
      <path d={`M27 ${y + 7} Q32 ${y + 11} 37 ${y + 7}`} fill="none" {...LINE} strokeWidth={2.5} />
    </>
  );
}

function Crab() {
  return (
    <>
      <path d="M14 38 L4 34 M14 44 L4 46 M50 38 L60 34 M50 44 L60 46" stroke="var(--color-kid-red)" strokeWidth="5" strokeLinecap="round" />
      <path d="M10 14 Q2 20 8 28 Q16 30 18 22 Z M54 14 Q62 20 56 28 Q48 30 46 22 Z" fill="var(--color-kid-red)" {...LINE} strokeWidth={2.5} />
      <path d="M12 50 Q12 26 32 26 Q52 26 52 50 Z" fill="var(--color-kid-red)" {...LINE} />
      <circle cx="25" cy="22" r="5" fill="#fff" {...LINE} strokeWidth={2} />
      <circle cx="39" cy="22" r="5" fill="#fff" {...LINE} strokeWidth={2} />
      <circle cx="26" cy="22" r="2" fill={INK} />
      <circle cx="40" cy="22" r="2" fill={INK} />
      <path d="M27 38 Q32 43 37 38" fill="none" {...LINE} strokeWidth={2.5} />
    </>
  );
}

function Shell() {
  // 구쟁기(소라)
  return (
    <>
      <path d="M14 50 Q12 30 32 8 Q52 30 50 50 Q32 60 14 50 Z" fill="#f2b36b" {...LINE} />
      <path d="M18 38 Q32 44 46 38 M22 26 Q32 30 42 26" fill="none" {...LINE} strokeWidth={2} />
      <path d="M14 40 L6 36 L13 46 M50 40 L58 36 L51 46" fill="#f2b36b" {...LINE} strokeWidth={2} />
      <Face y={44} />
    </>
  );
}

function Star() {
  return (
    <>
      <path d="M32 4 L39 22 L58 22 L43 34 L49 54 L32 42 L15 54 L21 34 L6 22 L25 22 Z" fill="var(--color-kid-yellow)" {...LINE} />
      <Face y={28} />
    </>
  );
}

const DRAW: Record<ItemKind, () => React.JSX.Element> = {
  bottle: Bottle,
  bag: Bag,
  can: Can,
  net: Net,
  foam: Foam,
  crab: Crab,
  shell: Shell,
  star: Star,
};

export function BeachItemArt({ kind }: { kind: ItemKind }) {
  const Draw = DRAW[kind];
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <Draw />
    </svg>
  );
}
