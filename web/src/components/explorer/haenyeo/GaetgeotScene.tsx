// 영상 4 · 갯것 — 물 빠진 바닷가, 꼼지락 갯것들, 다 줍지 않고 남겨 두기, 눈으로만 보기
import { INK, LINE, SEA, STONE, Samchun, Shell } from "./Samchun";

function Shore() {
  return (
    <>
      <path d="M-5 96 Q100 86 200 100 T325 92 V185 H-5 Z" fill="#e9c98f" {...LINE} />
      <g fill={STONE} {...LINE}>
        <path d="M20 150 q10 -26 40 -22 q22 4 18 26 Z" />
        <path d="M120 130 q14 -22 40 -14 q16 8 10 22 Z" />
        <path d="M230 160 q8 -24 36 -20 q24 4 20 24 Z" />
      </g>
      <ellipse cx="200" cy="150" rx="26" ry="8" fill={SEA} {...LINE} />
    </>
  );
}

function Crab({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} {...LINE} strokeWidth={2}>
      <path d="M-12 2 l-6 6 M12 2 l6 6 M-10 -4 l-6 -8 M10 -4 l6 -8" fill="none" />
      <circle cx="-17" cy="-14" r="4" fill="var(--color-kid-coral)" />
      <circle cx="17" cy="-14" r="4" fill="var(--color-kid-coral)" />
      <ellipse cx="0" cy="0" rx="13" ry="9" fill="var(--color-kid-coral)" />
      <circle cx="-4" cy="-3" r="1.6" fill={INK} stroke="none" />
      <circle cx="4" cy="-3" r="1.6" fill={INK} stroke="none" />
    </g>
  );
}

function Star({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 -12 L3.5 -4 L12 -4 L5 1.5 L8 10 L0 5 L-8 10 L-5 1.5 L-12 -4 L-3.5 -4 Z"
      fill="var(--color-kid-yellow)"
      {...LINE}
      strokeWidth={2}
    />
  );
}

/** 대나무 바구니(구덕) */
function Basket({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} {...LINE}>
      <path d="M-20 -18 L-16 6 H16 L20 -18 Z" fill="#d9b26b" />
      <path d="M-19 -9 H19 M-8 -18 V6 M4 -18 V6" fill="none" strokeWidth={1.5} />
    </g>
  );
}

function Heart({ x, y, delay }: { x: number; y: number; delay: number }) {
  return (
    <path
      className="st st-pop"
      style={{ animationDelay: `${delay}s` }}
      d={`M${x} ${y} c-6 -8 -14 0 0 10 c14 -10 6 -18 0 -10 Z`}
      fill="var(--color-kid-red)"
      {...LINE}
      strokeWidth={1.5}
    />
  );
}

export function GaetgeotScene({ shot }: { shot: number }) {
  if (shot === 0) {
    // 물이 빠져요(바닷물이 오른쪽으로 물러남)
    return (
      <>
        <rect width="320" height="180" fill="var(--color-kid-sky)" />
        <Shore />
        <g className="st st-tide">
          <path d="M200 84 Q240 110 220 140 Q210 170 240 190 H330 V84 Z" fill={SEA} {...LINE} />
        </g>
        <circle cx="60" cy="36" r="18" fill="var(--color-kid-yellow)" {...LINE} />
      </>
    );
  }
  if (shot === 1) {
    // 갯것들이 꼼지락
    return (
      <>
        <rect width="320" height="180" fill="var(--color-kid-lime-light)" />
        <Shore />
        <g className="st st-pop" style={{ animationDelay: "0.4s" }}><Crab x={92} y={156} /></g>
        <g className="st st-pop" style={{ animationDelay: "1.1s" }}><Star x={186} y={126} /></g>
        <g className="st st-pop" style={{ animationDelay: "1.8s" }}><Shell x={60} y={122} s={0.6} /></g>
        <g className="st st-pop" style={{ animationDelay: "2.5s" }}><Crab x={290} y={128} /></g>
        <g className="st st-pop" style={{ animationDelay: "3.2s" }}><Shell x={176} y={164} s={0.5} /></g>
      </>
    );
  }
  if (shot === 2) {
    // 다 줍지 않고 작은 친구는 남겨 두기
    return (
      <>
        <rect width="320" height="180" fill="var(--color-kid-lime-light)" />
        <Shore />
        <Samchun x={96} y={164} wave />
        <Basket x={136} y={160} />
        <Shell x={132} y={140} s={0.5} />
        <Crab x={210} y={164} />
        <Star x={264} y={120} s={0.8} />
        <Heart x={210} y={124} delay={1} />
        <Heart x={264} y={90} delay={1.6} />
      </>
    );
  }
  // 우리는 눈으로만 봐요
  return (
    <>
      <rect width="320" height="180" fill="var(--color-kid-lime-light)" />
      <Shore />
      <Samchun x={70} y={164} anim="st-bob" />
      <Crab x={170} y={156} />
      <Star x={214} y={128} s={0.8} />
      <g className="st st-pop" style={{ animationDelay: "0.8s" }}>
        <path d="M206 50 Q246 18 286 50 Q246 82 206 50 Z" fill="#fff" {...LINE} />
        <circle cx="246" cy="50" r="12" fill={SEA} {...LINE} />
        <circle cx="246" cy="50" r="5" fill={INK} />
      </g>
      <g className="st st-glow" stroke={INK} strokeWidth="3" strokeLinecap="round">
        <path d="M246 12 v-8 M276 20 l6 -6 M216 20 l-6 -6" />
      </g>
    </>
  );
}
