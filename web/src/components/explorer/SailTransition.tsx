// 출항 화면 전환: 시작 화면과 같은 바다 풍경(하늘 · 구름 · 해) 위로 갈매기가 날고 돌고래가 뛰어오르는 사이,
// 바당이 배가 왼쪽에서 오른쪽으로 건너갑니다. 시간은 lib/explorer-intro.ts 의 INTRO_LEAVE_MS 와 맞춰요.
// 직접 그린 그림이고, 색은 globals.css 의 토큰만 씁니다. 움직임을 끈 사람은 이 단계를 건너뜁니다.
import { IntroBoat } from "./IntroBoat";
import { IntroSky } from "./IntroSky";

const INK = "var(--color-kid-ink)";
const LINE = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

function Dolphin() {
  return (
    <svg viewBox="-8 0 150 80" className="w-full" aria-hidden="true">
      {/* 꼬리지느러미 · 몸(부리가 오른쪽) · 배 · 등지느러미 · 가슴지느러미 · 눈 */}
      <path d="M12 56 Q-2 52 -6 38 Q8 42 18 52 M12 58 Q0 66 -6 76 Q10 72 20 62" fill="var(--color-kid-blue)" {...LINE} strokeWidth={3} />
      <path d="M10 58 Q30 14 78 18 Q96 20 104 28 L134 30 Q122 40 106 40 Q92 66 52 66 Q26 66 10 58 Z" fill="var(--color-kid-blue)" {...LINE} />
      <path d="M32 61 Q62 67 98 42 Q72 56 32 61 Z" fill="#fff" stroke="none" />
      <path d="M56 22 Q60 2 78 16 Z" fill="var(--color-kid-blue)" {...LINE} strokeWidth={3} />
      <path d="M62 56 Q58 70 72 70 Q70 62 74 56 Z" fill="var(--color-kid-blue)" {...LINE} strokeWidth={3} />
      <circle cx="100" cy="30" r="3.5" fill={INK} />
    </svg>
  );
}

function Gull({ top, delay, dur, size }: { top: string; delay: number; dur: number; size: number }) {
  return (
    <div className="sail-gull absolute left-0" style={{ top, animationDelay: `${delay}s`, animationDuration: `${dur}s`, width: size }}>
      <svg viewBox="-30 -20 60 36" className="w-full" aria-hidden="true">
        <g className="intro-flap">
          <path d="M-24 0 Q-12 -14 0 0 Q12 -14 24 0" fill="none" {...LINE} />
        </g>
      </svg>
    </div>
  );
}

const WAVE_TOP = "M0 30 Q25 10 50 30 T100 30 T150 30 T200 30 T250 30 T300 30 T350 30 T400 30";

/** 물결 한 줄(이어 붙여 옆으로 흘러요). 채움에는 선을 두지 않고 윗선만 그려 옆 · 아래에 줄이 보이지 않게 */
function WaveRow({ color }: { color: string }) {
  return (
    <>
      {[0, 1].map((i) => (
        <svg key={i} viewBox="0 0 400 120" preserveAspectRatio="none" className="h-full w-1/2">
          <path d={`${WAVE_TOP} V121 H0 Z`} fill={color} stroke="none" />
          <path d={WAVE_TOP} fill="none" {...LINE} strokeWidth={3} />
        </svg>
      ))}
    </>
  );
}

export function SailTransition({ text }: { text: string }) {
  return (
    <div className="sail-scene pointer-events-none absolute inset-0 z-20 overflow-hidden bg-kid-sea-light" aria-hidden="true">
      <IntroSky />
      {/* 하늘을 나는 갈매기 */}
      <Gull top="14%" delay={0.2} dur={2.4} size={96} />
      <Gull top="26%" delay={0.7} dur={2.2} size={70} />
      <Gull top="8%" delay={1.1} dur={2.3} size={84} />

      {/* 바다: 뒤 물결 → 돌고래 → 배 → 앞 물결 */}
      <div className="absolute inset-x-0 bottom-0 h-[52%]">
        <div className="absolute inset-0 bg-kid-mint" />
        <div className="sail-wave absolute inset-x-0 -top-[3vh] flex h-[14vh] w-[200%]">
          <WaveRow color="var(--color-kid-mint)" />
        </div>

        <div className="sail-dolphin absolute top-[8%] w-[clamp(90px,11vw,160px)]" style={{ left: "22%", animationDelay: "0.6s" }}>
          <Dolphin />
        </div>
        <div className="sail-dolphin absolute top-[12%] w-[clamp(70px,8vw,120px)]" style={{ left: "58%", animationDelay: "1.3s" }}>
          <Dolphin />
        </div>

        <div className="sail-boat absolute left-0 top-[-8%] w-[clamp(240px,34vw,440px)]">
          <div className="sail-bob">
            <IntroBoat className="w-full" bare />
          </div>
        </div>

        <div className="sail-wave-front absolute inset-x-0 bottom-0 h-[34%] w-[200%] flex">
          <WaveRow color="var(--color-kid-blue)" />
        </div>
      </div>

      <p className="sail-text absolute inset-x-0 bottom-[5%] text-center font-kr-serif text-[20px] text-white">{text}</p>
    </div>
  );
}
