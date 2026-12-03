// 핵심 구성 5 — 바다에서 피할 것(마을어장 · 해녀 작업장 · 물가 안전 · 돌고래 · 결항)과 공식 안내 링크.
// 배편·개방 시간은 지어내지 않고 링크로만 안내합니다.
// 바탕은 밝은 파스텔(kid-yellow-light)이고, 카드는 굵은 테두리로 구분합니다.
import { ExternalLink } from "lucide-react";
import { Samchun, Tewak } from "./haenyeo/Samchun";
import { WalkingCrab } from "./WalkingCrab";
import { LookOnlyIcon } from "./LookOnlyIcon";
import { HaenyeoImoListen } from "./HaenyeoImoListen";
import { HAENYEO_IMO_LINE, OFFICIAL_LINKS, REF_LINKS } from "@/lib/explorer-data";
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

/** 구름 모양 말풍선 바탕: 뭉게뭉게 흰 구름 + 굵은 검은 테두리 + 그림자. 글 상자 크기에 맞춰 늘어나요 */
function CloudShape() {
  return (
    <svg viewBox="0 0 200 120" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 h-full w-full drop-shadow-[3px_3px_0_var(--color-kid-ink)]">
      <path
        d="M30 100 Q8 100 12 80 Q0 62 18 50 Q12 28 38 26 Q48 6 72 14 Q88 0 108 12 Q128 0 146 16 Q170 12 174 36 Q194 44 188 64 Q200 86 178 96 Q174 114 150 108 Q132 120 110 110 Q92 120 72 110 Q52 118 40 106 Q28 110 30 100 Z"
        fill="#fff"
        stroke="var(--color-kid-ink)"
        strokeWidth="3"
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 해녀 이모: 검은 고무 해녀복 · 이마에 올린 물안경 · 손 흔들기 + 옆에 테왁 · 망사리 */
function HaenyeoImo() {
  return (
    <svg viewBox="-62 -54 104 106" aria-hidden="true" className="haenyeo-imo h-auto w-[96px] shrink-0 sm:w-[132px]">
      <ellipse cx="-8" cy="46" rx="44" ry="5" fill="var(--color-kid-ink)" opacity="0.12" />
      <Tewak x={-38} y={8} s={0.8} />
      <Samchun x={10} y={44} wave />
    </svg>
  );
}

export function Manners({ t }: { t: UiText }) {
  // '바다에서 피할 것' 한 목록. 참고자료(트윈쉽스 R1) 3.7 안전 문구 4개를 여기에 합쳤어요.
  // 겹치던 것은 하나로: 마을어장은 원문(해루질까지) 한 장, 파도 높은 날 문장은 물가 안전 칸 안으로.
  // 별 스티커는 색 · 기울기를 조금씩 다르게 해 눈에 띄게 합니다. 링크는 근거 · 확인용이에요.
  const rules: { title: string; desc: string; bg: string; star: string; tilt: string; links: [string, string][] }[] = [
    { title: t.r1, desc: t.r1d, bg: "bg-kid-coral-light", star: "var(--color-kid-orange)", tilt: "-rotate-12", links: [] },
    { title: t.r2, desc: t.safeFarm, bg: "bg-kid-mint-light", star: "var(--color-kid-yellow)", tilt: "rotate-6", links: [[REF_LINKS.jejuGov, t.linkJeju]] },
    { title: t.r3, desc: t.r3d, bg: "bg-kid-lime-light", star: "var(--color-kid-blue)", tilt: "-rotate-6", links: [] },
    { title: t.safeWaterT, desc: `${t.safeWater} ${t.wave}`, bg: "bg-kid-coral-light", star: "var(--color-kid-blue)", tilt: "rotate-12", links: [[REF_LINKS.seaWeather, t.linkSea]] },
    { title: t.safeDolphinT, desc: t.safeDolphin, bg: "bg-kid-mint-light", star: "var(--color-kid-orange)", tilt: "-rotate-6", links: [[REF_LINKS.dolphinLaw, t.linkLaw]] },
    { title: t.safeFerryT, desc: t.safeFerry, bg: "bg-kid-lime-light", star: "var(--color-kid-yellow)", tilt: "rotate-6", links: [[REF_LINKS.ferryStatus, t.linkFerry], [REF_LINKS.seaWeather, t.linkSea]] },
  ];
  return (
    <section id="manners" className="scroll-mt-4 border-t-[2.5px] border-kid-ink bg-kid-yellow-light text-kid-ink">
      <div className="mx-auto flex max-w-[1200px] flex-wrap gap-10 px-6 py-14">
        <div className="min-w-0 flex-[1_1_420px]">
          <div className="text-base text-kid-ink/70">{t.sec5Label}</div>
          <div className="mt-1.5 flex flex-wrap items-center gap-6">
            <h2 className="max-w-[300px] font-display text-[clamp(30px,4vw,46px)] leading-tight">{t.sec3Title}</h2>
            {/* 해녀 이모가 테왁을 들고 손을 흔들며 제주어로 "눈으로만 봅서예!" — 아래 작은 글씨는 뜻(눈으로만 감상해 주세요) */}
            {/* 🔊 단추가 들어 있어 role="img" 로 묶지 않아요. 화면 읽기는 말풍선 글과 뜻을 그대로 읽어요 */}
            <div className="flex items-end gap-6 sm:gap-8">
              <HaenyeoImo />
              {/* 구름 모양 말풍선: 뭉게뭉게 테두리는 SVG(늘어나도 선 두께는 그대로), 꼬리는 이모 쪽으로 작은 구름 방울 둘 */}
              <p className="relative mb-16 flex min-w-0 max-w-[320px] flex-1 items-center gap-2 keep-ko px-9 py-8 font-round text-lg leading-snug">
                <CloudShape />
                {/* 휴대폰에서는 말풍선이 좁아 제주어 글이 들어갈 자리를 위해 작은 그림을 숨겨요 */}
                <span className="relative hidden sm:inline-flex">
                  <LookOnlyIcon width={56} />
                </span>
                <span className="relative flex flex-col">
                  <span lang="ko">{HAENYEO_IMO_LINE}</span>
                  <span className="mt-0.5 font-kid text-[13px] text-kid-ink/70">{t.badge}</span>
                </span>
                {/* 해녀 할머니 목소리로 듣기 */}
                <HaenyeoImoListen label={t.listen} />
                <span aria-hidden="true" className="absolute -left-4 bottom-2 h-4 w-4 rounded-full border-[2.5px] border-kid-ink bg-white" />
                <span aria-hidden="true" className="absolute -left-7 -bottom-2 h-2.5 w-2.5 rounded-full border-2 border-kid-ink bg-white" />
              </p>
            </div>
          </div>
          <ul className="mt-6 flex flex-col gap-2.5 text-kid-ink">
            {rules.map((r) => (
              <li key={r.title} className={`flex items-center gap-3.5 rounded-2xl border-2 border-kid-ink px-4 py-3.5 ${r.bg}`}>
                <StarSticker color={r.star} className={r.tilt} />
                <div className="min-w-0">
                  <div className="text-xl">{r.title}</div>
                  <p className="mt-0.5 text-base leading-relaxed text-kid-ink/80">{r.desc}</p>
                  {r.links.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
                      {r.links.map(([href, label]) => (
                        <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-8 items-center gap-1 text-sm text-kid-ink underline underline-offset-2">
                          {label}
                          <ExternalLink size={14} aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
          {/* 추측 금지 원칙: 배편 · 날씨 · 운영은 적지 않고, 가장 자주 쓰는 공식 링크 셋을 큰 단추로 바로 */}
          <div className="mt-5 rounded-2xl border-2 border-kid-ink bg-white px-4 py-3.5">
            <p className="text-base">🙅 {t.noGuess}</p>
            <p className="mt-2 text-sm text-kid-ink/70">{t.mainLinks}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {([
                [REF_LINKS.visitjeju, t.visitjeju],
                [REF_LINKS.seaWeather, t.kma],
                [REF_LINKS.ferryStatus, t.ferry],
              ] as const).map(([href, label]) => (
                <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-pill border-[2.5px] border-kid-ink bg-kid-orange px-4 py-2 text-base text-white no-underline shadow-pop">
                  {label}
                  <ExternalLink size={16} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div id="official" className="min-w-0 flex-[1_1_420px] scroll-mt-4">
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
              // 주소를 아직 정하지 못한 칸(href: null)은 링크 대신 자리만 보여 줍니다(지어내지 않음).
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
          {/* 링크 아래를 꽃게가 옆걸음으로 왔다 갔다 (꾸밈) */}
          <WalkingCrab />
        </div>
      </div>
    </section>
  );
}
