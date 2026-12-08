// 해녀 삼춘의 물질 도구 스티커 — 테왁 · 망사리, 빗창, 골갱이, 눈(물안경). 직접 그린 그림입니다.
// 오늘의 바다 낱말 카드 구역의 빈자리에 스티커처럼 붙입니다(흰 테두리 + 그림자 + 살짝 기울기).
// 이름은 제주어 그대로(한국어), 아래 작은 글씨로 고른 언어의 뜻풀이를 붙여요. 이름 · 뜻은 explorer-data.ts 의 HAENYEO_TOOLS.
import { HAENYEO_TOOLS, type HaenyeoToolId } from "@/lib/explorer-data";
import type { Lang } from "@/lib/explorer-types";

const INK = "var(--color-kid-ink)";
const LINE = { stroke: INK, strokeWidth: 3.5, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** 같은 그림을 흰 굵은 선으로 한 번 더 깔아 '오려 붙인 스티커' 테두리를 만들어요 */
function Backing({ children }: { children: React.ReactNode }) {
  return (
    <>
      <g stroke="#fff" strokeWidth="14" strokeLinejoin="round" strokeLinecap="round" fill="#fff">
        {children}
      </g>
      {children}
    </>
  );
}

function Tewak() {
  return (
    <Backing>
      <path d="M33 56 L67 56 L61 88 Q50 92 39 88 Z" fill="#fff" {...LINE} />
      <path d="M35 66 H65 M37 77 H63 M44 57 L45 89 M56 57 L55 89" fill="none" stroke={INK} strokeWidth="2" />
      <circle cx="50" cy="38" r="22" fill="var(--color-kid-tangerine)" {...LINE} />
      <path d="M29 44 Q50 56 71 44" fill="none" {...LINE} />
      <path d="M38 26 Q44 20 52 21" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
    </Backing>
  );
}

function Bitchang() {
  // 빗창: 길고 납작한 쇠막대 + 손잡이 고리 + 끈
  return (
    <Backing>
      <path d="M26 76 L76 22" fill="none" stroke={INK} strokeWidth="13" strokeLinecap="round" />
      <path d="M26 76 L76 22" fill="none" stroke="#a9b0bb" strokeWidth="7" strokeLinecap="round" />
      <path d="M72 18 Q84 16 80 30" fill="none" {...LINE} />
      <circle cx="22" cy="80" r="9" fill="none" {...LINE} strokeWidth={5} />
      <path d="M16 86 Q10 94 18 96 M28 86 Q32 94 26 97" fill="none" stroke="var(--color-kid-red)" strokeWidth="4" strokeLinecap="round" />
    </Backing>
  );
}

function Golgaengi() {
  // 골갱이: 나무 손잡이 + 갈고리처럼 굽은 쇠 날
  return (
    <Backing>
      <path d="M22 82 L50 52" fill="none" stroke={INK} strokeWidth="14" strokeLinecap="round" />
      <path d="M22 82 L50 52" fill="none" stroke="#b07a3a" strokeWidth="8" strokeLinecap="round" />
      <path d="M48 54 Q64 30 82 34 Q84 46 72 52" fill="#a9b0bb" {...LINE} />
      <path d="M58 46 Q68 38 76 40" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
    </Backing>
  );
}

function Nun() {
  // 눈: 해녀들이 쓰던 두 알 물안경 (족세눈)
  return (
    <Backing>
      <path d="M14 50 Q50 18 86 50" fill="none" stroke="var(--color-kid-lime)" strokeWidth="7" strokeLinecap="round" />
      <path d="M14 50 Q50 18 86 50" fill="none" stroke={INK} strokeWidth="2" />
      <circle cx="34" cy="54" r="15" fill="#bfe9ff" {...LINE} strokeWidth={5} />
      <circle cx="66" cy="54" r="15" fill="#bfe9ff" {...LINE} strokeWidth={5} />
      <path d="M49 54 H51" {...LINE} strokeWidth={6} />
      <path d="M26 48 L32 44 M58 48 L64 44" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
    </Backing>
  );
}

const DRAWINGS: Record<HaenyeoToolId, () => React.JSX.Element> = {
  tewak: Tewak,
  bitchang: Bitchang,
  golgaengi: Golgaengi,
  nun: Nun,
};

/** lift: 위(-)아래(+)로 비켜 붙이는 거리(px) — 줄을 맞춰 세우지 않고 손으로 붙인 듯 */
export function ToolSticker({ id, lang, tilt = 0, size = 96, lift = 0 }: { id: HaenyeoToolId; lang: Lang; tilt?: number; size?: number; lift?: number }) {
  const tool = HAENYEO_TOOLS[id];
  const Drawing = DRAWINGS[id];
  return (
    <figure className="tool-sticker m-0 flex shrink-0 flex-col items-center" style={{ transform: `translateY(${lift}px) rotate(${tilt}deg)` }}>
      <svg viewBox="0 0 100 100" aria-hidden="true" className="drop-shadow-[2px_3px_0_rgba(20,20,20,0.3)]" style={{ width: `min(${size}px, 21vw)`, height: `min(${size}px, 21vw)` }}>
        <Drawing />
      </svg>
      <figcaption className="-mt-1 flex flex-col items-center rounded-[10px] border-2 border-kid-ink bg-white px-2 py-0.5 leading-tight shadow-pop">
        <span lang="ko" className="font-display text-[21px]">{tool.name}</span>
        {/* 영어 · 일본어 뜻풀이는 길어서 한 줄로 묶으면 휴대폰에서 화면 밖으로 밀려나요 — 그림 너비 안에서 줄을 바꿉니다 */}
        <span className="max-w-[min(110px,24vw)] text-center text-[16px] text-kid-ink/70">{tool.gloss[lang]}</span>
      </figcaption>
    </figure>
  );
}

/** 구역 머리 오른쪽에 붙는 스티커 묶음 */
export function ToolStickerRow({ lang, label }: { lang: Lang; label: string }) {
  // 크기 · 기울기 · 높이를 저마다 다르게, 사이도 고르지 않게 — 줄 세운 듯 어색하지 않게 손으로 툭툭 붙인 느낌
  const stickers: { id: HaenyeoToolId; tilt: number; size: number; lift: number; gap: string }[] = [
    { id: "bitchang", tilt: -14, size: 84, lift: 14, gap: "" },
    { id: "golgaengi", tilt: 9, size: 104, lift: -12, gap: "-ml-1 sm:ml-1" },
    { id: "nun", tilt: -3, size: 78, lift: 4, gap: "ml-1 sm:ml-5" },
  ];
  return (
    <div role="group" aria-label={label} className="flex flex-col items-end gap-1">
      <span className="text-[17px] text-kid-ink/70">{label}</span>
      <div className="flex items-end justify-end pt-3">
        {stickers.map((s) => (
          <div key={s.id} className={s.gap}>
            <ToolSticker id={s.id} lang={lang} tilt={s.tilt} size={s.size} lift={s.lift} />
          </div>
        ))}
      </div>
    </div>
  );
}
