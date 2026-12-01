// 핵심 구성 4 — 지킬 것과 공식 안내 링크.
// 배편·개방 시간은 지어내지 않고 링크로만 안내합니다.
// 바탕은 밝은 파스텔(kid-yellow-light)이고, 카드는 굵은 테두리로 구분합니다.
import { ExternalLink } from "lucide-react";
import { LookOnlyIcon } from "./LookOnlyIcon";
import { OFFICIAL_LINKS } from "@/lib/explorer-data";
import type { UiText } from "@/lib/explorer-i18n";

/** 별 모양 스티커: 굵은 테두리 + 흰 반짝이 점 */
function StarSticker({ color, className = "" }: { color: string; className?: string }) {
  return (
    <svg width="44" height="44" viewBox="0 0 100 100" aria-hidden="true" className={`shrink-0 drop-shadow-[2px_2px_0_var(--color-kid-ink)] ${className}`}>
      <polygon
        points="50,4 61,34 94,26 72,50 96,68 63,70 66,96 50,76 34,96 37,70 4,68 28,50 6,26 39,34"
        fill={color}
        stroke="var(--color-kid-ink)"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <circle cx="44" cy="44" r="6" fill="#fff" />
    </svg>
  );
}

/** 원형 배지 아래쪽에 깔리는 바다: 두 겹 물결 + 흰 거품 줄 */
function BadgeSea() {
  return (
    <svg viewBox="0 0 160 60" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%] w-full">
      <path d="M0 18 Q20 8 40 18 T80 18 T120 18 T160 18 V60 H0 Z" fill="#7cc4ff" />
      <path d="M0 30 Q20 20 40 30 T80 30 T120 30 T160 30 V60 H0 Z" fill="var(--color-kid-blue)" />
      <path d="M0 18 Q20 8 40 18 T80 18 T120 18 T160 18" fill="none" stroke="#fff" strokeWidth="3" />
      <path d="M22 44 q6 -5 12 0 M96 48 q6 -5 12 0" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function Manners({ t }: { t: UiText }) {
  // 세 가지 약속마다 앞에 별 스티커를 붙여 눈에 띄게 합니다(색·기울기를 조금씩 다르게).
  const rules = [
    { title: t.r1, desc: t.r1d, bg: "bg-kid-coral-light", star: "var(--color-kid-orange)", tilt: "-rotate-12" },
    { title: t.r2, desc: t.r2d, bg: "bg-kid-mint-light", star: "var(--color-kid-yellow)", tilt: "rotate-6" },
    { title: t.r3, desc: t.r3d, bg: "bg-kid-lime-light", star: "var(--color-kid-blue)", tilt: "-rotate-6" },
  ];
  return (
    <section id="manners" className="scroll-mt-4 border-t-[2.5px] border-kid-ink bg-kid-yellow-light text-kid-ink">
      <div className="mx-auto flex max-w-[1200px] flex-wrap gap-10 px-6 py-14">
        <div className="min-w-0 flex-[1_1_420px]">
          <div className="text-base text-kid-ink/70">{t.sec4Label}</div>
          <div className="mt-1.5 flex flex-wrap items-center gap-6">
            <h2 className="max-w-[300px] font-display text-[clamp(30px,4vw,46px)] leading-tight">{t.sec3Title}</h2>
            <div
              role="img"
              aria-label={t.badge}
              className="relative flex h-[156px] w-[156px] shrink-0 rotate-[8deg] flex-col items-center justify-center gap-1 overflow-hidden rounded-full border-[3px] border-white bg-kid-yellow shadow-pop-lg px-3.5 pb-11 pt-1 text-center text-kid-ink outline outline-[3px] outline-kid-ink"
            >
              {/* 원판 아랫부분에 바다 물결 — 바다에서 지킬 약속이라는 걸 한눈에 */}
              <BadgeSea />
              <span className="relative">
                <LookOnlyIcon width={88} />
              </span>
              <span className="relative font-display text-lg leading-tight">{t.badge}</span>
            </div>
          </div>
          <div className="mt-6 flex flex-col gap-2.5 text-kid-ink">
            {rules.map((r) => (
              <div key={r.title} className={`flex items-center gap-3.5 rounded-2xl border-2 border-kid-ink px-4 py-3.5 ${r.bg}`}>
                <StarSticker color={r.star} className={r.tilt} />
                <div className="min-w-0">
                  <div className="text-xl">{r.title}</div>
                  <div className="mt-0.5 text-base text-kid-ink/80">{r.desc}</div>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3.5 text-base text-kid-ink/80">{t.wave}</p>
        </div>

        <div className="min-w-0 flex-[1_1_420px]">
          <h3 className="font-display text-[28px]">{t.officialTitle}</h3>
          <p className="mt-2.5 text-base leading-relaxed text-kid-ink/80">{t.officialNote}</p>
          <div className="mt-[18px] grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-2.5">
            {OFFICIAL_LINKS.map((link) => {
              const title = t[link.id];
              const desc = t[`${link.id}D` as keyof UiText];
              const body = (
                <>
                  <span className="flex items-center gap-1.5 text-lg">
                    {title}
                    {link.href && <ExternalLink size={16} aria-hidden="true" />}
                  </span>
                  <span className="text-sm text-kid-ink/70">{desc}</span>
                </>
              );
              // 주소를 정하지 못한 해운사 칸은 링크 대신 자리만 보여 줍니다.
              return link.href ? (
                <a
                  key={link.id}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-12 flex-col gap-1 rounded-[14px] border-2 border-kid-ink bg-white px-4 py-3.5 text-kid-ink no-underline shadow-pop"
                >
                  {body}
                </a>
              ) : (
                <div key={link.id} className="flex min-h-12 flex-col gap-1 rounded-[14px] border-2 border-dashed border-kid-ink bg-white/60 px-4 py-3.5 text-kid-ink">
                  {body}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
