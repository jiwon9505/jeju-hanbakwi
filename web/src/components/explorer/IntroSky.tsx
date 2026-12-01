// 시작 화면 뒤 하늘: 해 · 구름 · 날갯짓하는 새 · 지나가는 비행기. 직접 그린 꾸밈 그림입니다.
// 글 뒤에는 구름만 오도록 해 · 새 · 비행기를 양옆과 위쪽에 두었어요.
const INK = "var(--color-kid-ink)";
const LINE = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-50 18 Q-56 -6 -30 -8 Q-24 -32 4 -26 Q22 -42 42 -20 Q66 -18 58 8 Q64 22 44 22 H-40 Q-56 22 -50 18 Z" fill="#fff" {...LINE} strokeWidth={3} />
    </g>
  );
}

function Bird({ x, y, s = 1, delay = 0 }: { x: number; y: number; s?: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="intro-flap" style={{ animationDelay: `${delay}s` }}>
        <path d="M-22 0 Q-11 -12 0 0 Q11 -12 22 0" fill="none" {...LINE} />
      </g>
    </g>
  );
}

export function IntroSky() {
  return (
    <svg
      viewBox="0 0 1200 420"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-[60vh] w-full"
    >
      {/* 해 */}
      <g transform="translate(110 96)">
        <g className="intro-sun" stroke={INK} strokeWidth="4" strokeLinecap="round">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <path key={a} d="M0 -58 V-74" transform={`rotate(${a})`} />
          ))}
        </g>
        <circle r="44" fill="var(--color-kid-yellow)" {...LINE} />
        <circle cx="-14" cy="-6" r="4" fill={INK} />
        <circle cx="14" cy="-6" r="4" fill={INK} />
        <path d="M-12 12 Q0 22 12 12" fill="none" {...LINE} strokeWidth={3.5} />
      </g>
      <Cloud x={330} y={70} />
      <Cloud x={980} y={150} s={0.8} />
      <Cloud x={720} y={60} s={0.6} />
      {/* 새(갈매기) */}
      <Bird x={250} y={210} />
      <Bird x={300} y={180} s={0.7} delay={0.3} />
      <Bird x={900} y={260} s={0.9} delay={0.6} />
      <Bird x={950} y={232} s={0.6} delay={0.2} />
      {/* 비행기: 왼쪽에서 오른쪽으로 천천히 지나가요 */}
      <g className="intro-plane">
        <g transform="translate(560 120)">
          <path d="M-60 0 Q-60 -14 -40 -14 H44 Q66 -14 70 0 Q66 12 44 12 H-40 Q-60 12 -60 0 Z" fill="#fff" {...LINE} />
          <path d="M-56 -12 L-70 -36 L-48 -36 L-34 -14 Z" fill="var(--color-kid-coral)" {...LINE} strokeWidth={3} />
          <path d="M-6 0 L-26 30 L-2 30 L18 4 Z" fill="var(--color-kid-blue)" {...LINE} strokeWidth={3} />
          {[-24, -8, 8, 24].map((x) => (
            <circle key={x} cx={x} cy="-3" r="4" fill="#bfe9ff" stroke={INK} strokeWidth="2" />
          ))}
        </g>
      </g>
    </svg>
  );
}
