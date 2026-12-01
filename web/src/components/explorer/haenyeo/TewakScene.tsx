// 영상 2 · 테왁 — 테왁 소개, 안고 물에 뜨기, 망사리에 담기, 박으로 만든 옛 테왁
import { INK, LINE, Ripple, SEA, Samchun, Shell, Tewak } from "./Samchun";

function Sea({ top }: { top: number }) {
  return <path d={`M-5 ${top} Q40 ${top - 8} 80 ${top} T160 ${top} T240 ${top} T325 ${top} V185 H-5 Z`} fill={SEA} {...LINE} />;
}

function Bubbles({ x, y }: { x: number; y: number }) {
  return (
    <g fill="#f4fbff" {...LINE} strokeWidth={1.5}>
      {[0, 1, 2].map((i) => (
        <circle key={i} className="st st-bubble" style={{ animationDelay: `${i * 0.7}s` }} cx={x + i * 6} cy={y - i * 4} r={3 + i} />
      ))}
    </g>
  );
}

export function TewakScene({ shot }: { shot: number }) {
  if (shot === 0) {
    // 바닷가에서 테왁을 보여 주는 삼춘
    return (
      <>
        <rect width="320" height="180" fill="var(--color-kid-yellow-light)" />
        <Sea top={120} />
        <path d="M-5 150 Q120 132 325 156 V185 H-5 Z" fill="#e9c98f" {...LINE} />
        <Samchun x={130} y={166} s={1.15} wave />
        <g className="st st-pop" style={{ animationDelay: "0.5s" }}>
          <Tewak x={200} y={98} s={1.3} />
        </g>
        <g className="st st-glow" stroke={INK} strokeWidth="3" strokeLinecap="round">
          <path d="M236 64 l10 -8 M244 92 h12 M168 62 l-8 -8" />
        </g>
      </>
    );
  }
  if (shot === 1) {
    // 테왁을 안고 둥둥
    return (
      <>
        <rect width="320" height="180" fill="var(--color-kid-yellow-light)" />
        <circle cx="270" cy="38" r="18" fill="var(--color-kid-tangerine)" {...LINE} />
        <Sea top={112} />
        <g className="st st-bob">
          <Samchun x={136} y={170} />
          <Tewak x={194} y={126} s={1.05} />
        </g>
        <path d="M-5 134 Q40 126 80 134 T160 134 T240 134 T325 134 V185 H-5 Z" fill={SEA} opacity="0.9" />
        <Ripple d="M118 140 q10 -6 20 0 t20 0 t20 0 t20 0 M30 160 q10 -6 20 0 t20 0 M250 166 q10 -6 20 0 t20 0" />
        {/* 숨을 고르는 입김 */}
        <g className="st st-puff" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round">
          <path d="M106 112 q-10 -4 -20 0 M104 120 q-14 0 -26 6" />
        </g>
      </>
    );
  }
  if (shot === 2) {
    // 물속 단면: 테왁 아래 망사리에 해산물 담기
    return (
      <>
        <rect width="320" height="180" fill="var(--color-kid-sky)" />
        <path d="M-5 46 Q40 38 80 46 T160 46 T240 46 T325 46 V185 H-5 Z" fill={SEA} {...LINE} />
        <path d="M-5 170 Q60 150 120 166 T325 160 V185 H-5 Z" fill="#8a8a92" {...LINE} />
        <g className="st st-bob">
          <Tewak x={200} y={40} s={1.4} full />
        </g>
        <g transform="rotate(-70 110 130)">
          <g className="st st-slide-right">
            <Samchun x={110} y={160} goggles />
          </g>
        </g>
        <g className="st st-sink" style={{ animationDelay: "1.2s" }}>
          <Shell x={200} y={84} s={0.7} />
        </g>
        <Bubbles x={86} y={92} />
      </>
    );
  }
  // 옛날 테왁: 박 → 테왁
  return (
    <>
      <rect width="320" height="180" fill="var(--color-kid-yellow-light)" />
      <path d="M-5 150 H325 V185 H-5 Z" fill="#e9c98f" {...LINE} />
      <g className="st st-fade">
        {/* 말린 박 */}
        <path d="M86 52 q4 -10 10 -12" fill="none" {...LINE} />
        <circle cx="86" cy="96" r="38" fill="#e8d98a" {...LINE} />
        <path d="M60 80 q26 -18 52 0" fill="none" stroke={INK} strokeWidth="2" />
        <path d="M66 48 q-14 -4 -20 6 q12 6 20 -6 Z" fill="var(--color-kid-lime)" {...LINE} strokeWidth={2} />
      </g>
      <g className="st st-slide-right" style={{ animationDelay: "0.8s" }}>
        <path d="M140 96 H184 M172 84 L186 96 L172 108" fill="none" {...LINE} strokeWidth={5} />
      </g>
      <g className="st st-pop" style={{ animationDelay: "1.8s" }}>
        <Tewak x={240} y={90} s={1.6} />
      </g>
      <Samchun x={40} y={168} s={0.8} anim="st-bob" />
    </>
  );
}
