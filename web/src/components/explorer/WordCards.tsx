// 핵심 구성 2 — 오늘의 바다 낱말 카드 네 장.
import { Volume2 } from "lucide-react";
import { WORDS } from "@/lib/explorer-data";
import type { UiText } from "@/lib/explorer-i18n";
import type { Lang, SeaWord } from "@/lib/explorer-types";
// SeaWord: word(한국어) · reading · place · meaning · story

const TONE: Record<SeaWord["tone"], string> = {
  coral: "bg-kid-coral",
  yellow: "bg-kid-yellow",
  mint: "bg-kid-mint",
  lime: "bg-kid-lime",
};

export function WordCards({ lang, t }: { lang: Lang; t: UiText }) {
  return (
    <section id="words" className="mx-auto max-w-[1200px] scroll-mt-4 px-6 py-14">
      <div className="text-base text-kid-ink/70">{t.sec2Label}</div>
      <h2 className="mt-1.5 font-display text-[clamp(30px,4vw,46px)] leading-tight">{t.sec2Title}</h2>
      <p className="mt-2.5 text-lg text-kid-ink/80">{t.sec2Desc}</p>
      <div className="mt-7 grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5">
        {WORDS.map((w) => (
          <article key={w.word} className={`flex flex-col gap-3 rounded-[22px] border-[2.5px] border-kid-ink p-[18px] shadow-pop-lg ${TONE[w.tone]}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-pill bg-kid-ink px-2.5 py-1 text-[13px] text-white">{w.place[lang]}</span>
            </div>
            {/* 제주어 낱말은 번역하지 않고 한국어로 크게, 아래에 그 언어로 읽는 법 */}
            <div lang="ko" className="font-display text-[64px] leading-[0.95] tracking-tight">{w.word}</div>
            <div className="flex items-center gap-2">
              <span className="text-xl">{w.reading[lang]}</span>
              {/* 발음 녹음은 아직 없어 모양만 둡니다. */}
              <button
                type="button"
                aria-label={`${w.word} — ${t.listen}`}
                className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-kid-ink bg-white"
              >
                <Volume2 size={20} strokeWidth={2.2} aria-hidden="true" />
              </button>
            </div>
            <div className="rounded-[14px] border-2 border-kid-ink bg-white px-3 py-2.5">
              <div className="text-[13px] text-kid-ink/70">{t.meaningLabel}</div>
              <div className="mt-0.5 text-lg leading-snug">{w.meaning[lang]}</div>
            </div>
            <div className="grow rounded-[14px] bg-kid-ink px-3.5 py-3 text-white">
              <div className="text-base">{t.storyLabel}</div>
              <p className="mt-1.5 text-base leading-relaxed">{w.story[lang]}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
