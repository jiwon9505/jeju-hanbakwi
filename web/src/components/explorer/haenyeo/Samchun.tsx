// 해녀 삼춘 캐릭터와 영상 네 편이 같이 쓰는 소품 그림.
// 굵은 검은 테두리 + kid-* 색. 좌표의 (0, 0) 은 캐릭터의 발 가운데입니다.

export const INK = "var(--color-kid-ink)";
export const SUIT = "#34343c"; // 검은 고무 해녀복(테두리와 구분되게 조금 밝게)
export const SKIN = "#ffd9c7";
export const GLASS = "#bfe9ff"; // 물안경 · 물빛
export const SEA = "var(--color-kid-blue)";
export const STONE = "#8a8a92"; // 현무암 돌

/** 공통 테두리 */
export const LINE = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;

interface SamchunProps {
  x: number;
  y: number;
  s?: number;
  /** 왼쪽을 보게 뒤집기 */
  flip?: boolean;
  /** 오른팔을 흔들기 */
  wave?: boolean;
  /** 물안경을 눈에 쓰기(물속) — 아니면 이마 위로 올림 */
  goggles?: boolean;
  /** 몸에 붙일 애니메이션 이름(.st-*) */
  anim?: string;
}

export function Samchun({ x, y, s = 1, flip, wave, goggles, anim = "" }: SamchunProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <g className={anim ? `st ${anim}` : undefined}>
        {/* 왼팔 */}
        <rect x="-25" y="-44" width="9" height="28" rx="4.5" fill={SUIT} {...LINE} transform="rotate(14 -20 -44)" />
        {/* 몸 */}
        <path d="M-17 0 L-19 -36 Q-19 -48 0 -48 Q19 -48 19 -36 L17 0 Z" fill={SUIT} {...LINE} />
        <path d="M-18 -22 H18" stroke="var(--color-kid-orange)" strokeWidth="4" />
        {/* 오른팔 — 흔들 때는 어깨를 축으로 */}
        <g transform="translate(20 -44)">
          <g className={wave ? "st st-wave" : undefined}>
            {wave ? (
              <rect x="-2" y="-28" width="9" height="30" rx="4.5" fill={SUIT} {...LINE} transform="rotate(20 0 0)" />
            ) : (
              <rect x="-4.5" y="0" width="9" height="28" rx="4.5" fill={SUIT} {...LINE} transform="rotate(-14 0 0)" />
            )}
          </g>
        </g>
        {/* 머리: 고무옷 모자 + 얼굴 */}
        <circle cx="0" cy="-64" r="19" fill={SUIT} {...LINE} />
        <circle cx="0" cy="-61" r="14" fill={SKIN} {...LINE} />
        <circle cx="-8" cy="-56" r="3" fill="var(--color-kid-coral)" opacity="0.6" />
        <circle cx="8" cy="-56" r="3" fill="var(--color-kid-coral)" opacity="0.6" />
        <path d="M-4 -53 Q0 -50 4 -53" fill="none" {...LINE} strokeWidth={2.2} />
        {goggles ? (
          <rect x="-13" y="-68" width="26" height="11" rx="5.5" fill={GLASS} {...LINE} />
        ) : (
          <>
            <path d="M-7 -62 q2 -2.5 4 0 M3 -62 q2 -2.5 4 0" fill="none" {...LINE} strokeWidth={2.2} />
            <rect x="-12" y="-80" width="24" height="9" rx="4.5" fill={GLASS} {...LINE} />
          </>
        )}
      </g>
    </g>
  );
}

/** 주황 테왁 + 아래 망사리(그물 자루). (0, 0) 은 테왁 가운데 */
export function Tewak({ x, y, s = 1, full }: { x: number; y: number; s?: number; full?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-12 10 L-9 40 Q0 46 9 40 L12 10 Z" fill="#fff" {...LINE} />
      <path d="M-11 20 H11 M-10 30 H10 M-4 11 L-3 43 M4 11 L3 43" stroke={INK} strokeWidth="1.6" />
      {full && <circle cx="0" cy="33" r="5" fill="#f2d3a8" {...LINE} strokeWidth={2} />}
      <circle cx="0" cy="0" r="16" fill="var(--color-kid-tangerine)" {...LINE} />
      <path d="M-15 5 Q0 13 15 5" fill="none" {...LINE} />
    </g>
  );
}

/** 뿔 달린 구쟁기(소라) 껍데기. (0, 0) 은 가운데 */
export function Shell({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-12 -6 L-16 -14 L-8 -10 Z M-2 -12 L-2 -20 L4 -12 Z M8 -10 L14 -16 L13 -6 Z" fill="#f2d3a8" {...LINE} strokeWidth={2} />
      <path d="M-14 8 C-16 -6 -4 -14 6 -12 C14 -10 16 0 12 6 C8 12 -2 12 -14 8 Z" fill="#f2d3a8" {...LINE} />
      <path d="M-6 4 Q0 -6 8 0" fill="none" {...LINE} strokeWidth={2} />
    </g>
  );
}

/** 물결 줄 */
export function Ripple({ d }: { d: string }) {
  return <path d={d} fill="none" stroke="#f4fbff" strokeWidth="2.5" strokeLinecap="round" />;
}
