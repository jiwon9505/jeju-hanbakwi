// 바닷속 친구 달력에서 고른 보기(수산 생물 · 물고기 · 해조류)를 그린 그림. 직접 그린 SVG 입니다.
// 단추를 바꾸면 그림이 바뀌고(key), 해초 흔들기 · 물고기 둥실 · 물방울은 globals.css 의 .st-* 움직임을 씁니다.
// 움직임 끄기(prefers-reduced-motion)면 .sea-picture 안의 움직임은 멈춥니다.
import { TAXON_TEXT } from "@/lib/explorer-i18n";
import type { Lang } from "@/lib/explorer-types";
import type { SeaView } from "@/lib/sea-life";

const INK = "var(--color-kid-ink)";
const LINE = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const STONE = "#8a8a92";

function Seabed() {
  return <path d="M-5 170 Q80 150 170 166 T360 160 T520 168 T645 158 V205 H-5 Z" fill="#e9c98f" {...LINE} />;
}

function Bubbles({ x, y }: { x: number; y: number }) {
  return (
    <g fill="#f4fbff" {...LINE} strokeWidth={2}>
      {[0, 1, 2].map((i) => (
        <circle key={i} className="st st-bubble" style={{ animationDelay: `${i * 0.7}s` }} cx={x + (i % 2) * 8} cy={y - i * 10} r={4 + i} />
      ))}
    </g>
  );
}

/** 수산 생물: 바위 위의 구쟁기(소라) · 성게 · 고둥 · 불가사리 */
function Benthos() {
  return (
    <>
      <Seabed />
      <path d="M60 172 Q70 128 120 124 Q170 122 184 168 Z" fill={STONE} {...LINE} />
      <path d="M400 168 Q414 132 460 130 Q506 132 516 166 Z" fill={STONE} {...LINE} />
      {/* 구쟁기(소라) */}
      {/* 위치(transform)와 움직임(.st-bob)을 다른 g 에 둬야 움직임이 위치를 덮어쓰지 않아요 */}
      <g transform="translate(120 118) rotate(-14)">
        <g className="st st-bob">
        <path d="M-26 20 Q-28 -2 0 -38 Q28 -2 26 20 Q0 34 -26 20 Z" fill="#f2b36b" {...LINE} />
        <path d="M-22 6 Q0 16 22 6 M-16 -10 Q0 -2 16 -10 M-9 -24 Q0 -19 9 -24" fill="none" {...LINE} strokeWidth={2.2} />
        <path d="M-24 0 L-36 -6 L-26 8 M24 0 L36 -6 L26 8" fill="#f2b36b" {...LINE} strokeWidth={2.2} />
        <circle cx="-8" cy="12" r="3" fill={INK} />
        <circle cx="8" cy="12" r="3" fill={INK} />
        </g>
      </g>
      {/* 성게: 보라 공 + 가시 */}
      <g transform="translate(280 150)">
        <g stroke={INK} strokeWidth="3" strokeLinecap="round">
          {Array.from({ length: 12 }, (_, i) => {
            // 소수점을 한 자리로 잘라야 서버와 브라우저가 같은 숫자를 써요(아니면 hydration 경고)
            const a = (i / 12) * Math.PI * 2;
            const at = (r: number, f: (x: number) => number) => Math.round(f(a) * r * 10) / 10;
            return <line key={i} x1={at(18, Math.cos)} y1={at(18, Math.sin)} x2={at(32, Math.cos)} y2={at(32, Math.sin)} />;
          })}
        </g>
        <circle r="20" fill="#9b6bd6" {...LINE} />
        <circle cx="-7" cy="-2" r="3" fill={INK} />
        <circle cx="7" cy="-2" r="3" fill={INK} />
        <path d="M-5 7 Q0 11 5 7" fill="none" {...LINE} strokeWidth={2.2} />
      </g>
      {/* 고둥 */}
      <g transform="translate(460 118)">
        <g className="st st-bob" style={{ animationDelay: "0.8s" }}>
        <path d="M-18 10 C-22 -10 -4 -22 10 -18 C22 -14 24 0 18 8 C12 16 -6 16 -18 10 Z" fill="#ffd9c7" {...LINE} />
        <path d="M-6 6 Q2 -8 12 0 Q6 6 0 2" fill="none" {...LINE} strokeWidth={2.2} />
        </g>
      </g>
      {/* 불가사리 */}
      <path
        transform="translate(580 168) rotate(10)"
        d="M0 -22 L6 -7 L22 -7 L9 3 L14 19 L0 9 L-14 19 L-9 3 L-22 -7 L-6 -7 Z"
        fill="var(--color-kid-yellow)"
        {...LINE}
      />
      <Bubbles x={200} y={70} />
    </>
  );
}

function Fish({ x, y, color, s = 1, flip, delay = 0 }: { x: number; y: number; color: string; s?: number; flip?: boolean; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <g className="st st-bob" style={{ animationDelay: `${delay}s` }}>
        <path d="M22 0 L42 -16 L42 16 Z" fill={color} {...LINE} />
        <ellipse rx="28" ry="17" fill={color} {...LINE} />
        <path d="M6 -14 Q12 0 6 14" fill="none" {...LINE} strokeWidth={2.2} />
        <circle cx="-14" cy="-4" r="4" fill="#fff" {...LINE} strokeWidth={2} />
        <circle cx="-14" cy="-4" r="1.8" fill={INK} />
      </g>
    </g>
  );
}

/** 물고기: 옥돔(분홍) · 갈치(은빛 긴 몸) · 자리돔 떼(작고 짙은) · 방어(파란 등) */
function FishScene() {
  return (
    <>
      <Seabed />
      {/* 갈치: 길고 납작한 은빛 리본 */}
      <g className="st st-bob" style={{ animationDelay: "0.4s" }}>
        <path d="M150 52 Q230 34 320 52 Q400 68 470 50 L478 58 Q400 80 320 64 Q230 48 154 64 Z" fill="#dfe6ee" {...LINE} />
        <circle cx="166" cy="56" r="3" fill={INK} />
      </g>
      <Fish x={120} y={120} color="#ff8fa3" s={1.2} />
      <Fish x={430} y={112} color="var(--color-kid-blue)" s={1.1} flip delay={0.6} />
      {/* 자리돔 떼 */}
      {[
        [290, 120],
        [318, 136],
        [300, 150],
        [336, 112],
      ].map(([x, y], i) => (
        <Fish key={i} x={x} y={y} color="#5c6b8a" s={0.45} delay={i * 0.3} />
      ))}
      <Bubbles x={560} y={90} />
      <Bubbles x={70} y={70} />
    </>
  );
}

/** 해조류: 감태(넓은 갈색 잎) · 모자반(작은 공기주머니) · 우뭇가사리(빨간 덤불) */
function Seaweed() {
  return (
    <>
      <Seabed />
      {/* 감태 */}
      {[90, 140, 470].map((x, i) => (
        <g key={x} className="st st-sway" style={{ animationDelay: `${i * 0.5}s` }}>
          <path d={`M${x} 168 Q${x - 22} 120 ${x - 4} 80 Q${x + 12} 46 ${x - 2} 22 Q${x + 24} 60 ${x + 14} 100 Q${x + 6} 140 ${x + 10} 168 Z`} fill="#b07a3a" {...LINE} />
          <path d={`M${x + 2} 160 Q${x - 6} 110 ${x + 4} 60`} fill="none" {...LINE} strokeWidth={2} />
        </g>
      ))}
      {/* 모자반 */}
      {[280, 560].map((x, i) => (
        <g key={x} className="st st-sway" style={{ animationDelay: `${0.3 + i * 0.6}s` }}>
          <path d={`M${x} 168 Q${x - 8} 120 ${x + 4} 80 Q${x + 12} 50 ${x} 30`} fill="none" stroke="#7a8c2e" strokeWidth="6" strokeLinecap="round" />
          {[0, 1, 2, 3, 4].map((k) => (
            <circle key={k} cx={x + (k % 2 ? 10 : -8)} cy={150 - k * 26} r="6" fill="var(--color-kid-lime)" {...LINE} strokeWidth={2} />
          ))}
        </g>
      ))}
      {/* 우뭇가사리 */}
      <g transform="translate(380 168)">
        <path d="M0 0 Q-6 -24 -22 -36 M0 0 Q2 -30 -4 -52 M0 0 Q10 -22 26 -34 M-4 -52 Q-14 -60 -18 -70 M-4 -52 Q6 -62 8 -72" fill="none" stroke="var(--color-kid-red)" strokeWidth="5" strokeLinecap="round" />
      </g>
      <Bubbles x={210} y={60} />
    </>
  );
}

const SCENES: Record<SeaView, () => React.JSX.Element> = { benthos: Benthos, fish: FishScene, seaweed: Seaweed };

export function SeaViewPicture({ view, lang }: { view: SeaView; lang: Lang }) {
  const Scene = SCENES[view];
  return (
    <div className="sea-picture mt-5 flex justify-center overflow-hidden rounded-card border-[2.5px] border-kid-ink bg-kid-sea-light">
      <svg
        key={view}
        viewBox="0 0 640 200"
        role="img"
        aria-label={`${TAXON_TEXT[view].name[lang]} — ${TAXON_TEXT[view].hint[lang]}`}
        className="block h-auto w-full max-w-[720px]"
      >
        <rect width="640" height="200" fill="var(--color-kid-sea-light)" />
        <path d="M-5 26 Q40 16 80 26 T160 26 T240 26 T320 26 T400 26 T480 26 T560 26 T645 26" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        <g className="st st-fade">
          <Scene />
        </g>
      </svg>
    </div>
  );
}
