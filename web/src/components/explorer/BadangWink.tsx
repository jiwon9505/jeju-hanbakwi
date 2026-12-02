// 윙크하는 바당이 얼굴 — '바당이의 허니팁' 제목 옆에 붙여요. 얼굴 모양 · 색은 IntroKid.tsx 의 바당이와 같아요.
// 오른쪽 눈은 감고(윙크), 옆에 반짝 별 하나. 꾸밈 그림이라 읽어 주지 않아요.
const INK = "var(--color-kid-ink)";
const SKIN = "#ffd9b8";

export function BadangWink({ className }: { className?: string }) {
  return (
    <svg viewBox="46 10 148 156" aria-hidden="true" className={className} strokeLinejoin="round" strokeLinecap="round">
      {/* 얼굴 + 앞머리 */}
      <circle cx="120" cy="114" r="52" fill={SKIN} stroke={INK} strokeWidth="6" />
      <path d="M70 104 Q72 72 120 68 Q168 72 170 104 Q150 92 134 98 Q124 86 112 98 Q92 90 70 104 Z" fill={INK} />
      {/* 왼쪽 눈은 뜨고, 오른쪽 눈은 찡긋 */}
      <circle cx="102" cy="124" r="7.5" fill={INK} />
      <circle cx="104.5" cy="121.5" r="2.5" fill="#fff" />
      <path d="M129 126 Q138 116 147 126" stroke={INK} strokeWidth="6" fill="none" />
      {/* 볼 · 웃는 입 */}
      <ellipse cx="90" cy="142" rx="9" ry="5.5" fill="var(--color-kid-coral)" opacity="0.6" />
      <ellipse cx="150" cy="142" rx="9" ry="5.5" fill="var(--color-kid-coral)" opacity="0.6" />
      <path d="M108 140 Q120 156 132 140 Z" fill={INK} stroke={INK} strokeWidth="4" />
      <path d="M114 148 Q120 152 126 148" stroke="var(--color-kid-coral)" strokeWidth="4" fill="none" />
      {/* 물안경 */}
      <path d="M70 92 Q120 80 170 92" stroke="var(--color-kid-lime)" strokeWidth="8" fill="none" />
      <path d="M70 92 Q120 80 170 92" stroke={INK} strokeWidth="2.5" fill="none" />
      <rect x="88" y="74" width="30" height="22" rx="10" fill="#bfe9ff" stroke={INK} strokeWidth="5" />
      <rect x="122" y="74" width="30" height="22" rx="10" fill="#bfe9ff" stroke={INK} strokeWidth="5" />
      {/* 노란 벙거지 모자 */}
      <path d="M80 66 Q82 26 120 24 Q158 26 160 66 Z" fill="var(--color-kid-yellow)" stroke={INK} strokeWidth="6" />
      <path d="M84 56 Q120 48 156 56" stroke="var(--color-kid-orange)" strokeWidth="8" fill="none" />
      <ellipse cx="120" cy="68" rx="66" ry="11" fill="var(--color-kid-yellow)" stroke={INK} strokeWidth="6" />
      {/* 윙크 반짝 */}
      <path className="wink-spark" d="M178 112 L182 122 L192 126 L182 130 L178 140 L174 130 L164 126 L174 122 Z" fill="var(--color-kid-yellow)" stroke={INK} strokeWidth="3" />
    </svg>
  );
}
