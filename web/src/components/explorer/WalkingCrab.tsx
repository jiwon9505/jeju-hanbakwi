// 지킬 것 구역 '가기 전에 공식 안내 확인' 아래를 옆걸음으로 왔다 갔다 하는 꽃게. 사용자 그림을 보고 SVG 로 다시 그렸어요.
// 걸음(.crab-walk) · 다리 꼼지락(.crab-legs) · 집게 까딱(.crab-claw)은 globals.css, 움직임을 끄면 가운데에 가만히 서 있어요.
const RED = "var(--color-kid-red)";
const INK = "var(--color-kid-ink)";

/** 꽃게 그림 — 쓰레기 줍기 게임에서 쓰레기를 봉투로 나르는 꽃게도 이 그림을 써요 */
export function Crab() {
  return (
    <svg viewBox="0 0 600 600" className="h-full w-full" aria-hidden="true">
      {/* 다리 (양쪽 세 개씩) */}
      <g className="crab-legs" fill="none" stroke={RED} strokeWidth="28" strokeLinecap="round">
        <path d="M150 368 Q60 340 20 376" />
        <path d="M150 412 Q70 395 34 432" />
        <path d="M160 452 Q90 450 58 486" />
        <path d="M450 368 Q540 340 580 376" />
        <path d="M450 412 Q530 395 566 432" />
        <path d="M440 452 Q510 450 542 486" />
      </g>
      {/* 집게 팔 */}
      <path d="M160 250 L120 210 M440 250 L480 210" stroke={RED} strokeWidth="26" strokeLinecap="round" />
      <g className="crab-claw">
        <path d="M60 96 Q10 110 8 170 Q10 240 90 258 Q160 262 160 200 Q156 120 60 96 Z M66 126 L100 132 L72 168 Z" fill={RED} fillRule="evenodd" />
      </g>
      <g className="crab-claw crab-claw-right">
        <path d="M540 96 Q590 110 592 170 Q590 240 510 258 Q440 262 440 200 Q444 120 540 96 Z M534 126 L500 132 L528 168 Z" fill={RED} fillRule="evenodd" />
      </g>
      {/* 눈자루 + 눈 */}
      <path d="M210 160 L230 224 M390 160 L370 224" stroke={RED} strokeWidth="22" strokeLinecap="round" />
      <circle cx="206" cy="146" r="34" fill="#fff" stroke={RED} strokeWidth="12" />
      <circle cx="394" cy="146" r="34" fill="#fff" stroke={RED} strokeWidth="12" />
      <circle cx="214" cy="140" r="18" fill={INK} />
      <circle cx="398" cy="140" r="18" fill={INK} />
      {/* 몸통(반달 모양) + 웃는 입 */}
      <path d="M104 470 Q100 210 300 205 Q500 210 496 470 Q496 505 440 505 H160 Q104 505 104 470 Z" fill={RED} />
      <path d="M266 244 Q300 296 338 244" fill="none" stroke={INK} strokeWidth="12" strokeLinecap="round" />
    </svg>
  );
}

export function WalkingCrab() {
  return (
    // 길(트랙)의 폭 안에서만 걸으니 화면 밖으로 나가지 않아요
    <div aria-hidden="true" className="crab-track relative mt-5 h-[86px] w-full overflow-hidden">
      <div className="crab-walk absolute bottom-0 h-[78px] w-[78px]">
        <div className="crab-bob h-full w-full">
          <Crab />
        </div>
      </div>
      {/* 모래 바닥 */}
      <div className="absolute inset-x-0 bottom-0 h-1.5 rounded-pill bg-kid-ink/10" />
    </div>
  );
}
