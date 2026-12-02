// 시작 화면의 꼬마 탐험대원 '바당이'(바당 = 제주어로 바다). 직접 그린 그림입니다.
// 크루 그림(Characters.tsx)처럼 굵은 검은 테두리 + kid-* 색을 씁니다.
// 움직이는 부분에만 intro-* 클래스를 붙였고, 움직임을 끄면 그대로 서 있는 그림이 됩니다.
const INK = "var(--color-kid-ink)";
const SKIN = "#ffd9b8";

/** 바당이 자세: wave = 테왁 들고 손 흔들기, heart = 빈손으로 가슴 앞에서 손하트 */
export type KidPose = "wave" | "heart";

/** 서 있는 바당이. 마무리 인사에서는 pose="heart" */
export function IntroKid({ className = "", pose = "wave" }: { className?: string; pose?: KidPose }) {
  return (
    <svg viewBox="0 0 240 300" className={className} aria-hidden="true">
      <ellipse cx="120" cy="290" rx="64" ry="8" fill={INK} opacity="0.15" />
      <IntroKidBody bob pose={pose} />
    </svg>
  );
}

/** 손하트: 두 팔을 가슴 앞으로 모아 빨간 하트를 감싸고, 작은 하트 둘이 퐁퐁 떠올라요 */
function HeartArms() {
  return (
    <>
      <path d="M86 178 Q70 206 104 210 M154 178 Q170 206 136 210" stroke={INK} strokeWidth="20" strokeLinecap="round" fill="none" />
      <path d="M86 178 Q70 206 104 210 M154 178 Q170 206 136 210" stroke={SKIN} strokeWidth="9" strokeLinecap="round" fill="none" />
      <path d="M120 222 C92 204 98 178 120 190 C142 178 148 204 120 222 Z" fill="var(--color-kid-red)" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M108 190 Q112 184 118 188" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <circle cx="104" cy="210" r="11" fill={SKIN} stroke={INK} strokeWidth="5" />
      <circle cx="136" cy="210" r="11" fill={SKIN} stroke={INK} strokeWidth="5" />
      <g className="kid-heart-float">
        <path d="M184 120 C174 112 176 102 184 107 C192 102 194 112 184 120 Z" fill="var(--color-kid-coral)" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      </g>
      <g className="kid-heart-float kid-heart-float-late">
        <path d="M58 140 C50 134 52 126 58 130 C64 126 66 134 58 140 Z" fill="var(--color-kid-red)" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      </g>
    </>
  );
}

/**
 * 바당이 몸 그림(좌표 0~240 × 0~300). 배에 태울 때(IntroBoat)도 이 그림을 그대로 씁니다.
 * bob: 통통 튀는 등장 움직임을 붙일지 — 배 위에서는 배가 흔들리므로 끕니다.
 */
export function IntroKidBody({ bob = false, pose = "wave" }: { bob?: boolean; pose?: KidPose }) {
  return (
      <g className={bob ? "intro-bob" : undefined}>
        {/* 다리 + 노란 샌들 */}
        <path d="M100 244 V280 M140 244 V280" stroke={INK} strokeWidth="22" strokeLinecap="round" />
        <path d="M100 244 V280 M140 244 V280" stroke={SKIN} strokeWidth="11" strokeLinecap="round" />
        <path d="M86 284 H112 M128 284 H154" stroke={INK} strokeWidth="12" strokeLinecap="round" />
        <path d="M86 284 H112 M128 284 H154" stroke="var(--color-kid-yellow)" strokeWidth="5" strokeLinecap="round" />

        {/* 파란 잠수복 몸 + 라임 줄무늬 */}
        <path d="M80 176 Q82 154 120 154 Q158 154 160 176 L166 248 Q120 262 74 248 Z" fill="var(--color-kid-blue)" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
        <path d="M77 212 Q120 226 163 212" stroke="var(--color-kid-lime)" strokeWidth="9" fill="none" />

        {pose === "heart" ? (
          <HeartArms />
        ) : (
          <>
        {/* 왼팔: 테왁(주황 공) + 망사리(그물 주머니)를 들고 있어요 */}
        <path d="M86 176 Q64 196 58 214" stroke={INK} strokeWidth="20" strokeLinecap="round" fill="none" />
        <path d="M86 176 Q64 196 58 214" stroke={SKIN} strokeWidth="9" strokeLinecap="round" fill="none" />
        <path d="M28 246 L36 286 L64 286 L72 246 Z" fill="#fff" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d="M31 260 H69 M34 274 H66 M44 248 L46 286 M56 248 L54 286" stroke={INK} strokeWidth="3" />
        <circle cx="50" cy="232" r="27" fill="var(--color-kid-tangerine)" stroke={INK} strokeWidth="6" />
        <path d="M27 240 Q50 254 73 240" stroke={INK} strokeWidth="5" fill="none" />
        <path d="M38 220 Q44 212 54 212" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
        <circle cx="60" cy="214" r="9" fill={SKIN} stroke={INK} strokeWidth="5" />

        {/* 오른팔: 손 흔들기 (어깨를 축으로) */}
        <g className="intro-wave">
          <path d="M154 176 Q182 156 192 120" stroke={INK} strokeWidth="20" strokeLinecap="round" fill="none" />
          <path d="M154 176 Q182 156 192 120" stroke={SKIN} strokeWidth="9" strokeLinecap="round" fill="none" />
          <circle cx="194" cy="110" r="13" fill={SKIN} stroke={INK} strokeWidth="5" />
        </g>
          </>
        )}

        {/* 얼굴 */}
        <circle cx="120" cy="114" r="52" fill={SKIN} stroke={INK} strokeWidth="6" />
        <path d="M70 104 Q72 72 120 68 Q168 72 170 104 Q150 92 134 98 Q124 86 112 98 Q92 90 70 104 Z" fill={INK} />
        <circle cx="102" cy="124" r="7.5" fill={INK} />
        <circle cx="138" cy="124" r="7.5" fill={INK} />
        <circle cx="104.5" cy="121.5" r="2.5" fill="#fff" />
        <circle cx="140.5" cy="121.5" r="2.5" fill="#fff" />
        <ellipse cx="90" cy="142" rx="9" ry="5.5" fill="var(--color-kid-coral)" opacity="0.6" />
        <ellipse cx="150" cy="142" rx="9" ry="5.5" fill="var(--color-kid-coral)" opacity="0.6" />
        <path d="M108 140 Q120 156 132 140 Z" fill={INK} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <path d="M114 148 Q120 152 126 148" stroke="var(--color-kid-coral)" strokeWidth="4" fill="none" strokeLinecap="round" />

        {/* 이마 위로 올린 물안경 (라임 끈) */}
        <path d="M70 92 Q120 80 170 92" stroke="var(--color-kid-lime)" strokeWidth="8" fill="none" />
        <path d="M70 92 Q120 80 170 92" stroke={INK} strokeWidth="2.5" fill="none" />
        <rect x="88" y="74" width="30" height="22" rx="10" fill="#bfe9ff" stroke={INK} strokeWidth="5" />
        <rect x="122" y="74" width="30" height="22" rx="10" fill="#bfe9ff" stroke={INK} strokeWidth="5" />
        <path d="M94 80 L100 86 M128 80 L134 86" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />

        {/* 노란 벙거지 모자 + 주황 띠 */}
        <path d="M80 66 Q82 26 120 24 Q158 26 160 66 Z" fill="var(--color-kid-yellow)" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
        <path d="M84 56 Q120 48 156 56" stroke="var(--color-kid-orange)" strokeWidth="8" fill="none" />
        <ellipse cx="120" cy="68" rx="66" ry="11" fill="var(--color-kid-yellow)" stroke={INK} strokeWidth="6" />
      </g>
  );
}
