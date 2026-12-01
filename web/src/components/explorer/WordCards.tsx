// 핵심 구성 2 — 오늘의 바다 낱말 카드 네 장(장소 · 낱말 · 읽는 법 · 뜻).
// 해녀 삼춘 이야기와 그림 영상은 카드 아래 한 곳(HaenyeoStories)에 모았습니다.
import { Volume2 } from "lucide-react";
import { HaenyeoStories } from "./HaenyeoStories";
import { ToolStickerRow } from "./HaenyeoToolStickers";
import { WORD_TONE } from "./wordTone";
import { WORDS } from "@/lib/explorer-data";
import type { UiText } from "@/lib/explorer-i18n";
import type { Lang } from "@/lib/explorer-types";

export function WordCards({ lang, t }: { lang: Lang; t: UiText }) {
  return (
    <section id="words" className="mx-auto max-w-[1200px] scroll-mt-4 px-6 py-14">
      {/* 제목 왼쪽 · 오른쪽 빈자리에는 해녀 물질 도구 스티커(좁은 화면에서는 제목 아래 줄로) */}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0 flex-[1_1_420px]">
          <div className="text-base text-kid-ink/70">{t.sec2Label}</div>
          <h2 className="mt-1.5 font-display text-[clamp(30px,4vw,46px)] leading-tight">{t.sec2Title}</h2>
          <p className="mt-2.5 text-lg text-kid-ink/80">{t.sec2Desc}</p>
        </div>
        <ToolStickerRow lang={lang} label={t.toolsLabel} />
      </div>
      <div className="mt-7 grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5">
        {WORDS.map((w) => (
          <article key={w.word} className={`flex flex-col gap-3 rounded-[22px] border-[2.5px] border-kid-ink p-[18px] shadow-pop-lg ${WORD_TONE[w.tone]}`}>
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
          </article>
        ))}
      </div>
      <HaenyeoStories lang={lang} t={t} />
    </section>
  );
}
