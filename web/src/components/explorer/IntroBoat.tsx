// 시작 화면: 주황 배를 타고 손을 흔드는 바당이. 직접 그린 그림입니다.
// 바당이 몸은 IntroKid.tsx 의 IntroKidBody 를 그대로 쓰고, 다리 쪽은 배가 가립니다.
// 배는 .intro-boat 로 살랑 흔들리고, 옆의 테왁은 .intro-float 로 둥실 — 움직임을 끄면 멈춥니다.
import { IntroKidBody } from "./IntroKid";

const INK = "var(--color-kid-ink)";
const LINE = { stroke: INK, strokeWidth: 6, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** bare: 물결 띠 · 테왁 없이 배 + 바당이만(출항 화면 전환에서 바다 위를 달릴 때) */
export function IntroBoat({ className = "", bare = false }: { className?: string; bare?: boolean }) {
  return (
    // 위로 40 만큼 여유를 둬서 바당이 모자 꼭대기(y ≈ -10)가 그림 밖으로 잘리거나 말풍선에 붙지 않게 합니다.
    <svg viewBox="0 -40 400 360" className={className} aria-hidden="true">
      {/* 뒤쪽 물결 */}
      {!bare && <path d="M0 236 Q25 222 50 236 T100 236 T150 236 T200 236 T250 236 T300 236 T350 236 T400 236 V320 H0 Z" fill="var(--color-kid-mint)" {...LINE} strokeWidth={4} />}
      <g className="intro-boat">
        {/* 깃발 */}
        <path d="M66 198 V96" {...LINE} strokeWidth={5} fill="none" />
        <path d="M68 98 L112 112 L68 126 Z" fill="var(--color-kid-yellow)" {...LINE} strokeWidth={4} />
        {/* 바당이 (다리 쪽은 배 안) */}
        <g transform="translate(84 -34)">
          <IntroKidBody />
        </g>
        {/* 주황 배 + 흰 띠 + 동그란 창 */}
        <path d="M28 196 H372 L336 264 Q200 280 64 264 Z" fill="var(--color-kid-orange)" {...LINE} />
        <path d="M40 216 H360" stroke="#fff" strokeWidth="9" />
        <circle cx="110" cy="240" r="9" fill="#bfe9ff" {...LINE} strokeWidth={4} />
        <circle cx="290" cy="240" r="9" fill="#bfe9ff" {...LINE} strokeWidth={4} />
      </g>
      {/* 물에 떠 있는 테왁 */}
      {!bare && <g className="intro-float">
        <circle cx="366" cy="254" r="17" fill="var(--color-kid-tangerine)" {...LINE} strokeWidth={4} />
        <path d="M351 258 Q366 266 381 258" fill="none" {...LINE} strokeWidth={3} />
      </g>}
      {/* 앞쪽 물결 */}
      {!bare && <>
      <path d="M0 262 Q25 250 50 262 T100 262 T150 262 T200 262 T250 262 T300 262 T350 262 T400 262 V320 H0 Z" fill="var(--color-kid-blue)" {...LINE} strokeWidth={4} />
      <path d="M40 286 q10 -6 20 0 t20 0 M200 296 q10 -6 20 0 t20 0 M320 284 q10 -6 20 0" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
      </>}
    </svg>
  );
}
