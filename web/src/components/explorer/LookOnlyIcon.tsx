// "눈으로만 감상해 주세요" 그림: 반짝이는 눈의 동그란 얼굴 + 금지 표시가 붙은 손.
export function LookOnlyIcon({ width = 72 }: { width?: number }) {
  const ink = "var(--color-kid-ink)";
  const red = "var(--color-kid-red)";
  return (
    <svg width={width} height={width / 2} viewBox="0 0 96 48" aria-hidden="true" className="shrink-0">
      <circle cx="24" cy="24" r="21" fill="var(--color-kid-tangerine)" stroke={ink} strokeWidth="3" />
      <ellipse cx="16" cy="21" rx="6" ry="7.5" fill="#fff" stroke={ink} strokeWidth="2" />
      <ellipse cx="32" cy="21" rx="6" ry="7.5" fill="#fff" stroke={ink} strokeWidth="2" />
      <circle cx="17" cy="23" r="3.6" fill={ink} />
      <circle cx="33" cy="23" r="3.6" fill={ink} />
      <circle cx="18.3" cy="21.5" r="1.3" fill="#fff" />
      <circle cx="34.3" cy="21.5" r="1.3" fill="#fff" />
      <ellipse cx="10" cy="32" rx="4" ry="2.5" fill="#ff5c8a" />
      <ellipse cx="38" cy="32" rx="4" ry="2.5" fill="#ff5c8a" />
      <path d="M20 34 Q24 38 28 34" stroke={ink} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M63 36 V20 a3 3 0 0 1 6 0 V16 a3 3 0 0 1 6 0 V18 a3 3 0 0 1 6 0 V31 c0 6 -4 9 -9 9 h-3 c-3 0 -5 -1 -6 -4 Z" fill="#fff" stroke={ink} strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="72" cy="27" r="18" fill="none" stroke={red} strokeWidth="4" />
      <path d="M59.5 14.5 L84.5 39.5" stroke={red} strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
