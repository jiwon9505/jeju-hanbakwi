// 영상 4 · 물질 — 테왁 들고 함께 바다로, 서로 보이는 곳에서 둥둥,
// 숨이 긴 삼춘은 깊이 · 처음 배우는 해녀는 얕게, 망사리 가득 돌아와 나누기.
// 네 컷 모두 해녀 삼춘이 나오게 그렸습니다(이야기의 주인공이 해녀라서).
import { INK, LINE, Ripple, SEA, STONE, Samchun, Shell, Tewak } from "./Samchun";

const DEEP = "#2f6fd6"; // 깊은 물(GujaengiScene 과 같은 값)

function Sea({ top }: { top: number }) {
  return <path d={`M-5 ${top} Q40 ${top - 8} 80 ${top} T160 ${top} T240 ${top} T325 ${top} V185 H-5 Z`} fill={SEA} {...LINE} />;
}

function Bubbles({ x, y }: { x: number; y: number }) {
  return (
    <g fill="#f4fbff" {...LINE} strokeWidth={1.5}>
      {[0, 1, 2].map((i) => (
        <circle key={i} className="st st-bubble" style={{ animationDelay: `${i * 0.6}s` }} cx={x + (i % 2) * 6} cy={y - i * 6} r={3 + i} />
      ))}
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

export function MuljilScene({ shot }: { shot: number }) {
  if (shot === 0) {
    // 아침 바닷가: 삼춘 셋이 테왁을 들고 줄지어 바다로
    return (
      <>
        <rect width="320" height="180" fill="var(--color-kid-yellow-light)" />
        <g className="st st-rise">
          <circle cx="268" cy="44" r="20" fill="var(--color-kid-tangerine)" {...LINE} />
        </g>
        <Sea top={104} />
        <path d="M-5 140 Q120 124 325 146 V185 H-5 Z" fill="#e9c98f" {...LINE} />
        <g className="st st-slide-right">
          {[60, 130, 200].map((x, i) => (
            <g key={x} className="st st-bob" style={{ animationDelay: `${i * 0.3}s` }}>
              <Samchun x={x} y={164} s={0.85} wave={i === 2} />
              <Tewak x={x - 26} y={134} s={0.6} />
            </g>
          ))}
        </g>
      </>
    );
  }
  if (shot === 1) {
    // 바다 위에 여럿이 둥둥 — 서로 보이는 곳에서
    return (
      <>
        <rect width="320" height="180" fill="var(--color-kid-yellow-light)" />
        <Sea top={92} />
        {[70, 170, 260].map((x, i) => (
          <g key={x} className="st st-bob" style={{ animationDelay: `${i * 0.5}s` }}>
            <Samchun x={x} y={150} s={0.8} wave={i === 0} />
            <Tewak x={x + 30} y={118} s={0.8} />
          </g>
        ))}
        <path d="M-5 126 Q40 118 80 126 T160 126 T240 126 T325 126 V185 H-5 Z" fill={SEA} opacity="0.9" />
        <Ripple d="M40 140 q10 -6 20 0 t20 0 M150 150 q10 -6 20 0 t20 0 t20 0 M250 164 q10 -6 20 0 t20 0" />
        {/* 서로를 살피는 눈길 */}
        <g className="st st-glow" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeDasharray="2 7">
          <path d="M96 70 Q130 52 160 70 M196 70 Q226 52 250 70" />
        </g>
      </>
    );
  }
  if (shot === 2) {
    // 물속 단면: 숨이 긴 삼춘은 깊이, 처음 배우는 해녀는 얕게
    return (
      <>
        <rect width="320" height="180" fill="var(--color-kid-sky)" />
        <path d="M-5 34 Q40 26 80 34 T160 34 T240 34 T325 34 V185 H-5 Z" fill={SEA} {...LINE} />
        <path d="M150 185 L150 110 Q230 92 325 104 V185 Z" fill={DEEP} />
        <path d="M-5 112 Q60 100 150 110 L150 185 H-5 Z" fill="#e9c98f" {...LINE} />
        <path d="M150 170 Q220 156 325 166 V185 H150 Z" fill={STONE} {...LINE} />
        <Tewak x={34} y={30} s={0.7} />
        <Tewak x={196} y={30} s={0.7} />
        {/* 얕은 곳: 작게 그린 처음 배우는 해녀 — 머리를 아래로(물구나무 자세로 잠수) */}
        <g className="st st-sink">
          <g transform="rotate(180 70 72)">
            <Samchun x={70} y={99} s={0.7} goggles />
          </g>
        </g>
        <Bubbles x={84} y={56} />
        {/* 깊은 곳: 숨이 긴 삼춘은 바닥 가까이까지 */}
        <g className="st st-sink" style={{ animationDelay: "0.6s" }}>
          <g transform="rotate(180 236 112)">
            <Samchun x={236} y={154} goggles />
          </g>
        </g>
        <g className="st st-pop" style={{ animationDelay: "1.6s" }}>
          <Shell x={290} y={160} s={0.7} />
        </g>
        <Bubbles x={256} y={76} />
      </>
    );
  }
  // 물질 끝: 망사리 가득 들고 돌아와 함께 나누기
  return (
    <>
      <rect width="320" height="180" fill="var(--color-kid-coral-light)" />
      <Sea top={96} />
      <path d="M-5 128 Q120 114 325 134 V185 H-5 Z" fill="#e9c98f" {...LINE} />
      <Samchun x={90} y={168} wave />
      <Samchun x={210} y={168} flip anim="st-bob" />
      <g className="st st-pop" style={{ animationDelay: "0.4s" }}>
        <Tewak x={150} y={126} s={1.1} full />
      </g>
      <Shell x={128} y={170} s={0.55} />
      <Shell x={172} y={172} s={0.5} />
      <Heart x={150} y={78} delay={1} />
      <Heart x={110} y={60} delay={1.5} />
      <Heart x={192} y={62} delay={2} />
    </>
  );
}
