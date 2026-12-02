"use client";

// 맨 끝 마무리 — ① 꼬마 탐험대 여행 정리(구역을 순서대로, 누르면 그 구역으로) ② 바당이의 마무리 인사(🔊 듣기)
// ③ 제주에서 궁금하거나 도움이 필요할 때 연락처. 번호는 2026-12-02 공식 누리집에서 확인한 것만(explorer-data.ts 의 CONTACTS).
import { Phone, Volume2 } from "lucide-react";
import { IntroKid } from "./IntroKid";
import { BADANG_VOICE, CONTACTS } from "@/lib/explorer-data";
import { SPEECH_LANG } from "@/lib/explorer";
import type { UiText } from "@/lib/explorer-i18n";
import type { Lang } from "@/lib/explorer-types";
import { speakText } from "@/lib/speech";

export function ClosingSection({ lang, t }: { lang: Lang; t: UiText }) {
  // 화면에 나오는 순서 그대로 (시작 화면 → 크루 → 핵심 구성 1~5: 해안 · 낱말 · 바닷속 친구 · 쓰레기 줍기 · 약속 안내)
  const steps: { href: string; icon: string; title: string; desc: string }[] = [
    { href: "#top", icon: "⛵", title: t.byeStart, desc: t.byeStartD },
    { href: "#coast", icon: "🗺️", title: t.navCoast, desc: t.byeCoastD },
    { href: "#words", icon: "📖", title: t.navWords, desc: t.byeWordsD },
    { href: "#sealife", icon: "🐠", title: t.navSea, desc: t.byeSeaD },
    { href: "#game", icon: "🧹", title: t.gameTitle, desc: t.byeGameD },
    { href: "#manners", icon: "🤝", title: t.navManners, desc: t.byeMannersD },
  ];

  return (
    <section id="bye" className="scroll-mt-4 border-t-[2.5px] border-kid-ink bg-kid-sky">
      <div className="mx-auto max-w-[1200px] px-6 py-14">
        {/* ① 여행 정리 */}
        <h2 className="font-display text-[clamp(30px,4vw,46px)] leading-tight">
          <span aria-hidden="true">🧭 </span>
          {t.byeTitle}
        </h2>
        <p className="mt-2.5 max-w-[680px] text-lg text-kid-ink/80">{t.byeLead}</p>
        <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.href}>
              <a
                href={s.href}
                className="flex h-full items-start gap-3 rounded-[16px] border-[2.5px] border-kid-ink bg-white px-4 py-3 no-underline shadow-pop"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-kid-ink text-lg text-white">{i + 1}</span>
                <span className="min-w-0">
                  <span className="block font-display text-xl leading-tight">
                    <span aria-hidden="true">{s.icon} </span>
                    {s.title}
                  </span>
                  <span className="mt-0.5 block text-[15px] leading-snug text-kid-ink/75">{s.desc}</span>
                </span>
              </a>
            </li>
          ))}
        </ol>

        {/* ② 바당이 마무리 인사 */}
        <div className="mt-10 flex flex-wrap items-end justify-center gap-2">
          <IntroKid className="h-auto w-[120px] shrink-0" />
          <p className="relative mb-14 max-w-[460px] break-keep rounded-[28px] border-[3px] border-kid-ink bg-white px-6 py-4 text-center font-round text-xl leading-snug shadow-pop-lg">
            {t.byeHello}
            <button
              type="button"
              onClick={() => speakText(t.byeHello, SPEECH_LANG[lang], BADANG_VOICE, () => {})}
              aria-label={t.introListen}
              className="ml-2 inline-flex h-9 w-9 translate-y-1 items-center justify-center rounded-full border-2 border-kid-ink bg-kid-yellow align-baseline shadow-pop"
            >
              <Volume2 size={18} strokeWidth={2.4} aria-hidden="true" />
            </button>
          </p>
        </div>

        {/* ③ 도움이 필요할 때 */}
        <div className="mx-auto mt-4 max-w-[900px] rounded-card border-[2.5px] border-kid-ink bg-white p-5 shadow-pop-lg sm:p-6">
          <h3 className="font-display text-[clamp(22px,3vw,30px)] leading-tight">
            <span aria-hidden="true">☎️ </span>
            {t.contactTitle}
          </h3>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {CONTACTS.map((c) => (
              <li key={c.id} className={`rounded-[14px] border-2 border-kid-ink px-4 py-3 ${c.urgent ? "bg-kid-coral-light" : "bg-kid-sky"}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <span className="text-lg">{t[c.name]}</span>
                  <a href={`tel:${c.tel}`} className="flex items-center gap-1.5 rounded-pill border-2 border-kid-ink bg-white px-3 py-1 font-display text-xl no-underline">
                    <Phone size={16} aria-hidden="true" />
                    {c.number}
                  </a>
                </div>
                <p className="mt-1 text-[14px] leading-snug text-kid-ink/75">{t[c.desc]}</p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[13px] text-kid-ink/60">{t.contactNote}</p>
        </div>
      </div>
    </section>
  );
}
