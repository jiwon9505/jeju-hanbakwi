"use client";

// 첫 화면 조립. 고른 언어를 여기서 들고 있다가 각 구역에 넘깁니다.
import { useState } from "react";
import { Globe, Info } from "lucide-react";
import { CoastExplorer } from "./CoastExplorer";
import { CrewGrid } from "./CrewGrid";
import { Manners } from "./Manners";
import { SeaLifeCalendar } from "./SeaLifeCalendar";
import { WordCards } from "./WordCards";
import { htmlLang } from "@/lib/explorer";
import { LANG_OPTIONS, UI_TEXT } from "@/lib/explorer-i18n";
import type { Lang } from "@/lib/explorer-types";

const LANG_FONT: Record<Lang, string> = {
  ko: "font-kid",
  en: "font-kid",
  ja: "font-jp lang-cjk",
  zh: "font-tc lang-cjk",
};

export function ExplorerHome() {
  const [lang, setLang] = useState<Lang>("ko");
  const t = UI_TEXT[lang];

  return (
    <div lang={htmlLang(lang)} className={`min-h-screen bg-white text-kid-ink ${LANG_FONT[lang]}`}>
      <header className="border-b-[2.5px] border-kid-ink">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-6 py-4">
          <a href="#" className="flex items-center gap-2.5 no-underline">
            <svg width="34" height="34" viewBox="0 0 100 100" aria-hidden="true">
              <polygon points="50,0 61,30 95,20 72,46 100,62 66,66 70,100 50,74 30,100 34,66 0,62 28,46 5,20 39,30" fill="var(--color-kid-orange)" />
            </svg>
            <span className="font-display text-2xl">{t.brand}</span>
          </a>
          <div className="flex flex-wrap items-center gap-3">
            <nav aria-label={t.navLabel} className="flex flex-wrap gap-1.5">
              <a href="#coast" className="rounded-pill border-2 border-kid-ink px-3.5 py-2.5 text-[17px] no-underline">{t.navCoast}</a>
              <a href="#words" className="rounded-pill border-2 border-kid-ink px-3.5 py-2.5 text-[17px] no-underline">{t.navWords}</a>
              <a href="#sealife" className="rounded-pill border-2 border-kid-ink px-3.5 py-2.5 text-[17px] no-underline">{t.navSea}</a>
              <a href="#manners" className="rounded-pill border-2 border-kid-ink bg-kid-ink px-3.5 py-2.5 text-[17px] text-white no-underline">{t.navManners}</a>
            </nav>
            <div role="group" aria-label={t.langLabel} className="flex items-center gap-1 rounded-pill border-2 border-kid-ink bg-kid-sky p-1">
              <Globe size={20} className="mx-1" aria-hidden="true" />
              {LANG_OPTIONS.map((o) => (
                <button
                  key={o.code}
                  type="button"
                  lang={htmlLang(o.code)}
                  aria-pressed={o.code === lang}
                  onClick={() => setLang(o.code)}
                  className={`min-h-10 min-w-11 rounded-pill px-3 text-[15px] ${o.code === lang ? "bg-kid-ink text-white" : "text-kid-ink"}`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main>
        {/* 첫 화면: 제목 + 크루 */}
        <section className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-10 px-6 pb-10 pt-14">
          <div className="min-w-0 flex-[1_1_420px]">
            <div className="font-kr-serif text-[30px]">{t.heroPre}</div>
            <h1 className="mt-2 font-display text-[clamp(46px,7vw,88px)] leading-[1.02]">
              {t.heroTitle1}
              <br />
              {t.heroTitle2}
            </h1>
            <p className="mt-5 max-w-[500px] text-xl leading-relaxed">{t.heroLead}</p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <a href="#coast" className="rounded-[14px] border-[2.5px] border-kid-ink bg-kid-orange px-5 py-3.5 text-lg no-underline shadow-pop">{t.btnMap}</a>
              <a href="#words" className="rounded-[14px] border-[2.5px] border-kid-ink bg-white px-5 py-3.5 text-lg no-underline">{t.btnWords}</a>
            </div>
          </div>
          <CrewGrid lang={lang} t={t} />
        </section>

        {lang !== "ko" && (
          <div className="mx-auto mb-6 max-w-[1200px] px-6">
            <div className="flex items-center gap-2.5 rounded-[14px] border-2 border-kid-ink bg-kid-yellow-light px-4 py-3 text-base">
              <Info size={20} aria-hidden="true" />
              <span>{t.koOnlyNote}</span>
            </div>
          </div>
        )}

        <CoastExplorer lang={lang} t={t} />
        <WordCards lang={lang} t={t} />
        <SeaLifeCalendar lang={lang} t={t} />
        <Manners t={t} />
      </main>

      <footer className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-2 px-6 py-6 text-sm text-kid-ink/70">
        <span>{t.foot1}</span>
        <span>{t.foot2}</span>
      </footer>
    </div>
  );
}
