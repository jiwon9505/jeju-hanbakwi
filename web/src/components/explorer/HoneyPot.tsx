// 꿀단지 스티커 — '바당이의 허니팁' 제목 옆에 붙이는 꾸밈 그림. 하얀 테두리로 스티커처럼 보이게 해요.
export function HoneyPot({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className} strokeLinejoin="round" strokeLinecap="round">
      {/* 스티커 하얀 테두리 */}
      <circle cx="24" cy="25" r="22" fill="#fff" stroke="var(--color-kid-ink)" strokeWidth="2" />
      <g stroke="var(--color-kid-ink)" strokeWidth="2">
        {/* 단지 몸통 */}
        <path d="M13 21 Q9 30 14 37 Q24 42 34 37 Q39 30 35 21 Z" fill="var(--color-kid-orange)" />
        {/* 넘쳐 흐르는 꿀 */}
        <path d="M13 21 Q14 27 17 25 Q19 30 22 25 Q25 29 28 24 Q31 28 35 21 Z" fill="var(--color-kid-yellow)" />
        {/* 뚜껑 띠 */}
        <rect x="12" y="15" width="24" height="7" rx="3.5" fill="var(--color-kid-yellow)" />
        {/* 꿀 막대 */}
        <path d="M30 15 L37 6" fill="none" />
        <rect x="34.5" y="3" width="6" height="5" rx="2" fill="var(--color-kid-yellow)" transform="rotate(40 37.5 5.5)" />
        {/* 'HONEY' 대신 하트 */}
        <path d="M24 34 C17 29 20 25 24 28 C28 25 31 29 24 34 Z" fill="var(--color-kid-coral)" strokeWidth="1.6" />
      </g>
    </svg>
  );
}
