"use client";

// 맨 끝 마무리 — ① 바당이의 마무리 인사(🔊 듣기) ② 제주에서 궁금하거나 도움이 필요할 때 연락처 ③ Tip: 메뉴별 아이와 가기 좋은 식당. 번호는 2026-12-02 공식 누리집에서 확인한 것만(explorer-data.ts 의 CONTACTS).
import { Phone, Volume2 } from "lucide-react";
import { IntroKid } from "./IntroKid";
import { KidFoodTip } from "./KidFoodTip";
import { BADANG_VOICE, CONTACTS } from "@/lib/explorer-data";
import { SPEECH_LANG } from "@/lib/explorer";
import type { UiText } from "@/lib/explorer-i18n";
import type { Lang } from "@/lib/explorer-types";
import { speakText } from "@/lib/speech";

export function ClosingSection({ lang, t }: { lang: Lang; t: UiText }) {
  return (
    <section id="bye" className="scroll-mt-4 border-t-[2.5px] border-kid-ink bg-kid-sky">
      <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6">
        {/* ① 바당이 마무리 인사 */}
        <div className="flex flex-wrap items-end justify-center gap-2">
          <IntroKid pose="heart" className="h-auto w-[120px] shrink-0" />
          <p className="relative mb-14 max-w-[460px] keep-ko rounded-[28px] border-[3px] border-kid-ink bg-white px-6 py-4 text-center font-round text-xl leading-snug shadow-pop-lg">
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

        {/* ② 도움이 필요할 때 */}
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

        {/* ③ Tip — 메뉴를 고르면 아이와 가기 좋은 식당 + 네이버 지도 */}
        <KidFoodTip lang={lang} t={t} />
      </div>
    </section>
  );
}
