// 영상 1 · 불턱 — 바다에서 올라와 돌담 안 모닥불가에서 몸 녹이며 이야기하기
import { GLASS, INK, LINE, Ripple, SEA, STONE, Samchun } from "./Samchun";

/** 둥근 돌담: 뒤쪽 둥근 줄 + 앞쪽 낮은 줄 */
function StoneWall({ front }: { front?: boolean }) {
  const back = [40, 70, 100, 130, 160, 190, 220, 250, 280];
  return (
    <g fill={STONE} {...LINE}>
      {front
        ? [60, 92, 228, 260].map((x) => <ellipse key={x} cx={x} cy={166} rx="17" ry="11" />)
        : back.flatMap((x, i) => {
            const y = 116 - Math.sin((i / 8) * Math.PI) * 14;
            return [
              <ellipse key={`${x}a`} cx={x} cy={y} rx="17" ry="11" />,
              <ellipse key={`${x}b`} cx={x + 15} cy={y - 18} rx="16" ry="10" />,
            ];
          })}
    </g>
  );
}

function Fire({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-22 6 L22 -4 M-22 -4 L22 6" stroke="#8a5a2b" strokeWidth="7" strokeLinecap="round" />
      <path d="M-22 6 L22 -4 M-22 -4 L22 6" fill="none" {...LINE} strokeWidth={1.5} />
      <g className="st st-flicker">
        <path d="M0 -4 C-18 -10 -14 -30 -4 -44 C-4 -32 4 -30 6 -40 C16 -28 18 -10 0 -4 Z" fill="var(--color-kid-orange)" {...LINE} />
        <path d="M0 -6 C-8 -10 -6 -20 0 -26 C6 -20 8 -10 0 -6 Z" fill="var(--color-kid-yellow)" {...LINE} strokeWidth={2} />
      </g>
    </g>
  );
}

function Ground() {
  return <path d="M-5 140 H325 V185 H-5 Z" fill="#e9c98f" {...LINE} />;
}

export function BulteokScene({ shot }: { shot: number }) {
  if (shot === 0) {
    // 차가운 바다에서 올라와 부르르
    return (
      <>
        <rect width="320" height="180" fill="var(--color-kid-sky)" />
        <path d="M-5 112 H325 V185 H-5 Z" fill={SEA} {...LINE} />
        <g className="st st-rise">
          <Samchun x={160} y={160} s={1.1} anim="st-shiver" />
        </g>
        <path d="M-5 132 Q40 124 80 132 T160 132 T240 132 T325 132 V185 H-5 Z" fill={SEA} {...LINE} />
        <Ripple d="M30 150 q10 -6 20 0 t20 0 M240 160 q10 -6 20 0 t20 0" />
        {/* 추워서 떨리는 줄 */}
        <g className="st st-glow" fill="none" stroke={GLASS} strokeWidth="3" strokeLinecap="round">
          <path d="M112 66 q-6 6 0 12 q6 6 0 12 M208 66 q6 6 0 12 q-6 6 0 12" />
        </g>
        {/* 찬 바람 눈송이 */}
        <path d="M250 32 v20 M241 37 l18 10 M241 47 l18 -10 M60 28 v20 M51 33 l18 10 M51 43 l18 -10" fill="none" stroke={GLASS} strokeWidth="3" strokeLinecap="round" />
      </>
    );
  }
  if (shot === 1) {
    // 돌담 안에 모닥불
    return (
      <>
        <rect width="320" height="180" fill="var(--color-kid-coral-light)" />
        <Ground />
        <StoneWall />
        <Fire x={170} y={150} />
        <g className="st st-slide-right">
          <Samchun x={96} y={162} />
        </g>
        <StoneWall front />
        {/* 바람은 돌담에 막혀요 */}
        <g fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" className="st st-glow">
          <path d="M300 40 h-30 q-8 0 -8 -8 M310 56 h-40" />
        </g>
      </>
    );
  }
  if (shot === 2) {
    // 불가에서 두 삼춘이 바다 이야기
    return (
      <>
        <rect width="320" height="180" fill="var(--color-kid-coral-light)" />
        <Ground />
        <StoneWall />
        <Fire x={160} y={150} />
        <Samchun x={92} y={162} anim="st-bob" />
        <Samchun x={228} y={162} flip anim="st-bob" />
        <g className="st st-pop" style={{ animationDelay: "0.6s" }}>
          <path d="M120 16 H200 Q210 16 210 26 V54 Q210 64 200 64 H170 L160 76 L156 64 H120 Q110 64 110 54 V26 Q110 16 120 16 Z" fill="#fff" {...LINE} />
          <path d="M124 46 q8 -10 16 0 t16 0 t16 0 t16 0" fill="none" stroke={SEA} strokeWidth="4" strokeLinecap="round" />
          <circle cx="178" cy="30" r="7" fill="var(--color-kid-yellow)" {...LINE} strokeWidth={2} />
        </g>
        <StoneWall front />
      </>
    );
  }
  // 따뜻해져서 다시 힘이 나요 — 여기가 불턱
  return (
    <>
      <rect width="320" height="180" fill="var(--color-kid-coral-light)" />
      <Ground />
      <StoneWall />
      <Fire x={200} y={150} />
      <Samchun x={130} y={162} s={1.1} wave />
      {[176, 196, 220].map((x, i) => (
        <path key={x} className="st st-bubble" style={{ animationDelay: `${i * 0.6}s` }} d={`M${x} 92 c-6 -8 -14 0 0 10 c14 -10 6 -18 0 -10 Z`} fill="var(--color-kid-red)" {...LINE} strokeWidth={1.5} />
      ))}
      <g className="st st-pop" style={{ animationDelay: "0.8s" }}>
        <rect x="226" y="20" width="76" height="40" rx="10" fill="#fff" {...LINE} />
        <text x="264" y="48" textAnchor="middle" fontSize="22" fontFamily="var(--font-display)" fill={INK} lang="ko">불턱</text>
      </g>
      <StoneWall front />
    </>
  );
}
