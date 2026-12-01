// 영상 3 · 구쟁기 — 숨 참고 물속으로, 바위 틈 구쟁기 찾기, 망사리에 담기, 숨비소리
import { INK, LINE, Ripple, SEA, STONE, Samchun, Shell, Tewak } from "./Samchun";

const DEEP = "#2f6fd6"; // 깊은 물(kid-blue 보다 한 단계 짙게)

function Seabed() {
  return (
    <>
      <path d="M-5 150 Q40 136 80 148 T170 142 T250 150 T325 140 V185 H-5 Z" fill={STONE} {...LINE} />
      {[30, 268, 296].map((x, i) => (
        <path key={x} className="st st-sway" style={{ animationDelay: `${i * 0.4}s` }} d={`M${x} 150 q-10 -20 0 -36 q10 -16 0 -32`} fill="none" stroke="var(--color-kid-lime)" strokeWidth="6" strokeLinecap="round" />
      ))}
    </>
  );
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

export function GujaengiScene({ shot }: { shot: number }) {
  if (shot === 0) {
    // 숨 참고 쏙 — 머리부터 물속으로
    return (
      <>
        <rect width="320" height="180" fill="var(--color-kid-sky)" />
        <path d="M-5 50 Q40 42 80 50 T160 50 T240 50 T325 50 V185 H-5 Z" fill={SEA} {...LINE} />
        <Tewak x={232} y={44} s={0.9} />
        <g className="st st-sink">
          <g transform="rotate(180 150 120)">
            <Samchun x={150} y={110} goggles />
          </g>
        </g>
        <Bubbles x={150} y={176} />
        <Ripple d="M120 64 q10 -6 20 0 t20 0 t20 0" />
      </>
    );
  }
  if (shot === 1) {
    // 바위 틈에서 구쟁기 발견
    return (
      <>
        <rect width="320" height="180" fill={DEEP} />
        <Seabed />
        <path d="M150 150 L176 118 L210 112 L236 150 Z" fill={STONE} {...LINE} />
        <path d="M150 150 L158 128 L186 120 L196 150 Z" fill="#5c5c64" {...LINE} />
        <g className="st st-pop" style={{ animationDelay: "1s" }}>
          <Shell x={176} y={140} s={0.9} />
        </g>
        <g className="st st-glow" stroke="var(--color-kid-yellow)" strokeWidth="3" strokeLinecap="round">
          <path d="M176 104 v-10 M196 110 l8 -8 M156 110 l-8 -8" />
        </g>
        <g transform="rotate(-80 80 110)">
          <g className="st st-slide-right">
            <Samchun x={80} y={140} goggles />
          </g>
        </g>
        <Bubbles x={60} y={60} />
      </>
    );
  }
  if (shot === 2) {
    // 망사리에 쏙
    return (
      <>
        <rect width="320" height="180" fill={DEEP} />
        <Seabed />
        <g transform="translate(206 24) scale(2.2)">
          <path d="M-12 10 L-9 40 Q0 46 9 40 L12 10 Z" fill="#fff" {...LINE} strokeWidth={1.5} />
          <path d="M-11 20 H11 M-10 30 H10 M-4 11 L-3 43 M4 11 L3 43" stroke={INK} strokeWidth="0.8" />
        </g>
        <g className="st st-sink" style={{ animationDelay: "0.6s" }}>
          <Shell x={206} y={104} s={0.8} />
        </g>
        <g transform="rotate(-70 110 120)">
          <Samchun x={110} y={150} goggles anim="st-bob" />
        </g>
        <Bubbles x={96} y={70} />
      </>
    );
  }
  // 물 위로 올라와 휘— 숨비소리
  return (
    <>
      <rect width="320" height="180" fill="var(--color-kid-mint-light)" />
      <path d="M-5 112 H325 V185 H-5 Z" fill={SEA} {...LINE} />
      <g className="st st-rise">
        <Samchun x={130} y={168} s={1.05} />
      </g>
      <Tewak x={186} y={124} />
      <path d="M-5 134 Q40 126 80 134 T160 134 T240 134 T325 134 V185 H-5 Z" fill={SEA} {...LINE} />
      <Ripple d="M40 150 q10 -6 20 0 t20 0 M230 160 q10 -6 20 0 t20 0" />
      <g fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round">
        {[0, 1, 2].map((i) => (
          // 입에서 퍼져 나가는 소리 물결 ")))"
          <path key={i} className="st st-glow" style={{ animationDelay: `${i * 0.3}s` }} d={`M${152 + i * 12} ${100 - i * 6} q${8 + i * 3} ${10 + i * 6} 0 ${20 + i * 12}`} />
        ))}
      </g>
      <text x="230" y="60" fontSize="26" fontFamily="var(--font-display)" fill={INK} className="st st-pop" style={{ animationDelay: "1s" }} lang="ko">
        휘—
      </text>
    </>
  );
}
