// 꼬마 탐험대 크루 네 명의 그림. 제주 바다의 사물을 캐릭터로 만들었습니다.
// 색은 globals.css 의 --color-kid-* 토큰을 씁니다.
import type { CrewId } from "@/lib/explorer-types";

const INK = "var(--color-kid-ink)";

function Tewagi() {
  // 테왁이: 주황 테왁 몸 + 물안경 + 망사리 치마
  return (
    <>
      <path d="M62 132 L74 184 L126 184 L138 132 Z" fill="#fff" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
      <path d="M66 150 H134 M70 168 H130 M88 134 L92 184 M112 134 L108 184" stroke={INK} strokeWidth="3.5" />
      <path d="M150 74 L170 74 L170 26" stroke={INK} strokeWidth="6" fill="none" />
      <path d="M170 30 L170 18" stroke="var(--color-kid-orange)" strokeWidth="12" strokeLinecap="round" />
      <circle cx="100" cy="92" r="64" fill="var(--color-kid-tangerine)" stroke={INK} strokeWidth="6" />
      <path d="M44 122 Q100 146 156 122" stroke={INK} strokeWidth="6" fill="none" />
      <rect x="56" y="58" width="88" height="46" rx="22" fill="#bfe9ff" stroke={INK} strokeWidth="6" />
      <circle cx="82" cy="81" r="9" fill={INK} />
      <circle cx="118" cy="81" r="9" fill={INK} />
      <path d="M88 112 Q100 122 112 112" stroke={INK} strokeWidth="6" fill="none" strokeLinecap="round" />
    </>
  );
}

function Gujaengi() {
  // 구쟁이: 뿔 달린 소라 껍데기 집 + 돋보기
  return (
    <>
      <path d="M56 70 L42 52 L70 60 Z M86 48 L80 26 L102 42 Z M122 38 L124 16 L140 38 Z M154 48 L170 32 L172 58 Z" fill="#f2d3a8" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M36 152 C26 100 58 50 110 40 C152 32 182 62 170 100 C162 126 132 134 112 122 C96 112 100 90 118 90 C132 90 134 106 122 108" fill="#f2d3a8" stroke={INK} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="86" cy="152" rx="56" ry="34" fill="#ffd9c7" stroke={INK} strokeWidth="6" />
      <circle cx="70" cy="146" r="8" fill={INK} />
      <circle cx="102" cy="146" r="8" fill={INK} />
      <path d="M78 164 Q86 171 94 164" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M144 166 L128 184" stroke={INK} strokeWidth="9" strokeLinecap="round" />
      <circle cx="158" cy="150" r="20" fill="#e9f8ff" stroke={INK} strokeWidth="6" />
    </>
  );
}

function Sungsungi() {
  // 숭숭이: 구멍 숭숭 현무암 + 탐험 모자
  return (
    <>
      <path d="M40 132 C36 84 70 62 104 64 C146 66 168 94 164 134 C160 168 130 184 100 184 C66 184 44 168 40 132 Z" fill="#4a4a50" stroke={INK} strokeWidth="6" />
      <circle cx="60" cy="152" r="6" fill="#28282c" />
      <circle cx="148" cy="150" r="5" fill="#28282c" />
      <circle cx="132" cy="170" r="4" fill="#28282c" />
      <ellipse cx="84" cy="122" rx="13" ry="15" fill="#fff" />
      <ellipse cx="122" cy="122" rx="13" ry="15" fill="#fff" />
      <circle cx="87" cy="125" r="7" fill={INK} />
      <circle cx="125" cy="125" r="7" fill={INK} />
      <path d="M90 150 Q103 160 116 150" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" />
      <ellipse cx="104" cy="74" rx="66" ry="11" fill="#e9c98f" stroke={INK} strokeWidth="6" />
      <path d="M56 72 Q104 2 152 72 Z" fill="#e9c98f" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
      <path d="M62 64 Q104 52 146 64" stroke="var(--color-kid-orange)" strokeWidth="8" fill="none" />
    </>
  );
}

function Sumbi() {
  // 숨비: 파란 물방울 + 이마의 물안경 + 휘파람
  return (
    <>
      <path d="M96 24 C126 64 156 96 156 134 C156 168 130 186 96 186 C62 186 36 168 36 134 C36 96 66 64 96 24 Z" fill="var(--color-kid-blue)" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
      <path d="M52 124 C56 102 76 90 92 98 C102 104 98 116 88 114" stroke="#fff" strokeWidth="8" fill="none" strokeLinecap="round" />
      <rect x="58" y="80" width="76" height="22" rx="11" fill="var(--color-kid-lime)" stroke={INK} strokeWidth="5" />
      <circle cx="82" cy="132" r="7" fill={INK} />
      <circle cx="112" cy="132" r="7" fill={INK} />
      <circle cx="106" cy="158" r="6" fill={INK} />
      <path d="M134 150 Q150 144 166 150 M136 166 Q156 162 178 170" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
    </>
  );
}

const DRAWINGS: Record<CrewId, () => React.JSX.Element> = {
  tewagi: Tewagi,
  gujaengi: Gujaengi,
  sungsungi: Sungsungi,
  sumbi: Sumbi,
};

export function CrewCharacter({ id, size = 96 }: { id: CrewId; size?: number }) {
  const Drawing = DRAWINGS[id];
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden="true" className="shrink-0">
      <Drawing />
    </svg>
  );
}
