// 어린이 플로깅 칸의 흰 바탕 뒤에 옅게 깔리는 '바다 쓰레기로 만든 것들' 그림 다섯 개.
// 실제 작품 사진이 아니라, 흔히 하는 되살림(업사이클) 예를 직접 그린 그림이에요 — 아래에 '그림 예시'라고 밝혀요.
// 글을 가리지 않게 옅게(투명도는 globals.css 의 .upcycle-art), 눌리지 않게, 화면 읽기에서는 숨겨요.
const INK = "var(--color-kid-ink)";
const LINE = { fill: "none", stroke: INK, strokeWidth: 4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

/** 병뚜껑 모자이크 — 알록달록 병뚜껑으로 만든 물고기 */
function CapMosaic() {
  const caps: [number, number, string][] = [
    [30, 50, "var(--color-kid-red)"], [46, 40, "var(--color-kid-yellow)"], [46, 60, "var(--color-kid-blue)"], [62, 32, "var(--color-kid-mint)"],
    [62, 50, "var(--color-kid-orange)"], [62, 68, "var(--color-kid-lime)"], [78, 42, "var(--color-kid-coral)"], [78, 58, "var(--color-kid-sky)"],
  ];
  return (
    <svg viewBox="0 0 120 100">
      <path d="M94 50 L114 34 L114 66 Z" {...LINE} fill="var(--color-kid-yellow)" />
      {caps.map(([x, y, c]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="9" fill={c} stroke={INK} strokeWidth="3" />
      ))}
      <circle cx="24" cy="46" r="2.5" fill={INK} />
    </svg>
  );
}

/** 씨글라스(바다에서 동글동글해진 유리) 목걸이 */
function SeaGlassNecklace() {
  return (
    <svg viewBox="0 0 100 100">
      <path d="M14 14 Q50 70 86 14" {...LINE} strokeWidth={3} />
      {[[30, 42, "#9ee6c9"], [50, 52, "#7cc4ff"], [70, 42, "#c8f0a0"]].map(([x, y, c]) => (
        <path key={String(x)} d={`M${x} ${y} q8 4 6 14 q-6 8 -13 2 q-5 -10 7 -16 z`} fill={String(c)} stroke={INK} strokeWidth="3" />
      ))}
    </svg>
  );
}

/** 버려진 그물(폐어망)로 엮은 가방 */
function NetBag() {
  return (
    <svg viewBox="0 0 100 100">
      <path d="M34 34 Q34 12 50 12 Q66 12 66 34" {...LINE} />
      <path d="M20 34 H80 L72 90 H28 Z" {...LINE} fill="var(--color-kid-sky)" />
      {[34, 48, 62, 76].map((y) => (
        <path key={y} d={`M${22 + (y - 34) / 8} ${y} H${78 - (y - 34) / 8}`} {...LINE} strokeWidth={2} />
      ))}
      {[36, 50, 64].map((x) => (
        <path key={x} d={`M${x} 34 L${x + (x - 50) / 6} 90`} {...LINE} strokeWidth={2} />
      ))}
    </svg>
  );
}

/** 떠밀려 온 부표를 잘라 만든 화분 */
function BuoyPlanter() {
  return (
    <svg viewBox="0 0 100 100">
      <path d="M50 44 Q40 24 28 22 M50 44 Q54 20 70 16 M50 44 Q62 30 80 32" {...LINE} stroke="var(--color-kid-lime)" strokeWidth={6} />
      <path d="M22 46 H78 Q80 90 50 92 Q20 90 22 46 Z" {...LINE} fill="var(--color-kid-orange)" />
      <path d="M22 46 H78" {...LINE} />
      <path d="M30 62 H70" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/** 페트병을 잘라 붙인 물고기 조형물 */
function BottleFish() {
  return (
    <svg viewBox="0 0 120 80">
      <path d="M18 40 Q50 6 88 40 Q50 74 18 40 Z" {...LINE} fill="#d7f3ff" />
      <path d="M88 40 L112 22 L106 40 L112 58 Z" {...LINE} fill="#d7f3ff" />
      {[36, 50, 64].map((x) => (
        <path key={x} d={`M${x} 26 Q${x + 6} 40 ${x} 54`} {...LINE} strokeWidth={2.5} />
      ))}
      <circle cx="28" cy="36" r="3" fill={INK} />
      <rect x="6" y="34" width="10" height="12" rx="3" fill="var(--color-kid-blue)" stroke={INK} strokeWidth="3" />
    </svg>
  );
}

// 자리: 글이 많은 가운데를 비우고 가장자리에 흩어 놓아요. 휴대폰에서는 셋만(sm 이상에서 다섯)
const ARTS = [
  { Art: CapMosaic, cls: "right-[-10px] top-3 w-[120px] rotate-[8deg] sm:w-[150px]" },
  { Art: SeaGlassNecklace, cls: "left-[-8px] top-[34%] w-[84px] -rotate-[10deg] hidden sm:block" },
  { Art: NetBag, cls: "right-2 top-[46%] w-[96px] rotate-[6deg] hidden sm:block" },
  { Art: BuoyPlanter, cls: "bottom-16 left-1 w-[92px] -rotate-[6deg]" },
  { Art: BottleFish, cls: "bottom-3 right-3 w-[120px] -rotate-[4deg] sm:w-[140px]" },
];

export function UpcycleBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {ARTS.map(({ Art, cls }, i) => (
        <div key={i} className={`upcycle-art absolute ${cls}`}>
          <Art />
        </div>
      ))}
    </div>
  );
}
