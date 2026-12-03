"use client";

// 첫 화면 조립. 고른 언어를 여기서 들고 있다가 각 구역에 넘깁니다.
// 처음에는 시작 화면(ExplorerIntro)이 위를 덮고, 걷히면 아래의 전체 화면을 씁니다.
// 전체 화면을 미리 그려 두는 까닭: #구역 공유 링크가 바로 그 자리로 가고, 자료도 미리 불러오게 하려고요.
import { useEffect, useState } from "react";
import { Info, Music, VolumeX } from "lucide-react";
import { BadangPlanner } from "./BadangPlanner";
import { BeachCleanupGame } from "./BeachCleanupGame";
import { ClosingSection } from "./ClosingSection";
import { HoneyTipFab } from "./HoneyTipFab";
import { CoastExplorer } from "./CoastExplorer";
import { CrewGrid } from "./CrewGrid";
import { ExplorerIntro } from "./ExplorerIntro";
import { LangSwitch } from "./LangSwitch";
import { Manners } from "./Manners";
import { RealSeaViews } from "./RealSeaViews";
import { SeaLifeCalendar } from "./SeaLifeCalendar";
import { WordCards } from "./WordCards";
import { INTRO_FOCUS_ID, useExplorerIntro } from "@/hooks/useExplorerIntro";
import { useExplorerMusic } from "@/hooks/useExplorerMusic";
import { BADANG_VOICE, REF_LINKS } from "@/lib/explorer-data";
import { NavIcon } from "./NavIcon";
import { htmlLang, SPEECH_LANG } from "@/lib/explorer";
import { speakText, warmUpVoices } from "@/lib/speech";
import { UI_TEXT } from "@/lib/explorer-i18n";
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
  const intro = useExplorerIntro();
  // 음성 목록을 미리 불러 둬서, 처음 누를 때부터 바당이 · 크루가 고른 목소리로 말하게 합니다.
  useEffect(() => warmUpVoices(), []);
  const music = useExplorerMusic();

  function startExploring() {
    music.playIfWanted(); // 누르는 순간이어야 브라우저가 소리를 허락합니다
    speakText(t.introGo, SPEECH_LANG[lang], BADANG_VOICE, () => {}); // 바당이: "좋아, 날 따라와!"
    intro.start();
  }

  return (
    <div lang={htmlLang(lang)} className={`min-h-screen bg-white text-kid-ink ${LANG_FONT[lang]}`}>
      {intro.phase !== "done" && (
        <ExplorerIntro lang={lang} t={t} leaving={intro.phase === "leaving"} onLang={setLang} onStart={startExploring} />
      )}
      {/* 시작 화면이 떠 있는 동안 뒤의 화면은 누를 수도, 초점이 갈 수도 없게 */}
      <div inert={intro.phase !== "done"}>
        <header className="border-b-[2.5px] border-kid-ink">
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-6 py-4">
            <a href="#" className="flex items-center gap-2.5 no-underline">
              <svg width="34" height="34" viewBox="0 0 100 100" aria-hidden="true">
                <polygon points="50,0 61,30 95,20 72,46 100,62 66,66 70,100 50,74 30,100 34,66 0,62 28,46 5,20 39,30" fill="var(--color-kid-orange)" />
              </svg>
              <span className="font-display text-2xl">{t.brand}</span>
            </a>
            {/* 휴대폰: 메뉴 네 칸이 한 줄(칸 안에서만 글이 줄바꿈), 그 아래 언어 · 음악 한 줄 / 넓은 화면: 한 줄에 모두 */}
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <nav aria-label={t.navLabel} className="grid w-full grid-cols-4 gap-1 sm:flex sm:w-auto sm:gap-1.5">
                <a href="#coast" className="flex min-h-11 flex-col items-center justify-center gap-0.5 keep-ko rounded-pill border-2 border-kid-ink px-1 py-1.5 text-center text-[clamp(12px,3.6vw,17px)] leading-tight no-underline sm:flex-row sm:gap-1.5 sm:px-3.5 sm:py-2"><NavIcon name="map" />{t.navCoast}</a>
                <a href="#words" className="flex min-h-11 flex-col items-center justify-center gap-0.5 keep-ko rounded-pill border-2 border-kid-ink px-1 py-1.5 text-center text-[clamp(12px,3.6vw,17px)] leading-tight no-underline sm:flex-row sm:gap-1.5 sm:px-3.5 sm:py-2"><NavIcon name="words" />{t.navWords}</a>
                <a href="#sealife" className="flex min-h-11 flex-col items-center justify-center gap-0.5 keep-ko rounded-pill border-2 border-kid-ink px-1 py-1.5 text-center text-[clamp(12px,3.6vw,17px)] leading-tight no-underline sm:flex-row sm:gap-1.5 sm:px-3.5 sm:py-2"><NavIcon name="sea" />{t.navSea}</a>
                <a href="#manners" className="flex min-h-11 flex-col items-center justify-center gap-0.5 keep-ko rounded-pill border-2 border-kid-ink px-1 py-1.5 text-center text-[clamp(12px,3.6vw,17px)] leading-tight no-underline sm:flex-row sm:gap-1.5 sm:px-3.5 sm:py-2 bg-kid-ink text-white"><NavIcon name="promise" />{t.navManners}</a>
              </nav>
              <div className="flex items-center justify-between gap-2 sm:justify-start sm:gap-3">
              <LangSwitch lang={lang} label={t.langLabel} onChange={setLang} />
              <button
                type="button"
                aria-pressed={music.playing}
                aria-label={t.musicLabel}
                title={music.playing ? t.musicOff : t.musicOn}
                onClick={music.toggle}
                className={`flex min-h-12 min-w-12 shrink-0 items-center justify-center rounded-pill border-2 border-kid-ink ${music.playing ? "bg-kid-yellow" : "bg-white"}`}
              >
                {music.playing ? <Music size={22} aria-hidden="true" /> : <VolumeX size={22} aria-hidden="true" />}
              </button>
              </div>
            </div>
          </div>
        </header>

        <main>
          {/* 첫 화면: 제목 + 크루 */}
          <section className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-10 px-6 pb-10 pt-14">
            <div className="min-w-0 flex-[1_1_420px]">
              {/* 참고자료(트윈쉽스 R1): 결과물 맨 위에서 '학습용 결과물(공식 안내 아님)'임을 작고 분명하게 밝혀요. 누르면 공식 링크로 */}
              <a
                href="#official"
                className="mb-4 inline-flex min-h-9 items-center gap-1.5 rounded-pill border-2 border-kid-ink bg-white px-3 py-1 text-sm text-kid-ink no-underline"
                title={t.learnBadgeNote}
              >
                <Info size={16} aria-hidden="true" />
                {t.learnBadge}
              </a>
              <div className="font-kr-serif text-[30px]">{t.heroPre}</div>
              <h1 id={INTRO_FOCUS_ID} tabIndex={-1} className="mt-2 font-display text-[clamp(46px,7vw,88px)] leading-[1.02]">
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
          {/* 그림 지도 뒤에 따로 액자로 감싼 실제 해안 풍경(AI 실사화 · 출처 표기) */}
          <RealSeaViews lang={lang} t={t} />
          <WordCards lang={lang} t={t} />
          <SeaLifeCalendar lang={lang} t={t} />
          <BeachCleanupGame lang={lang} t={t} />
          <Manners t={t} />
          {/* 맨 끝: 여행 정리 · 바당이 마무리 인사 · 도움이 필요할 때 연락처 */}
          <ClosingSection lang={lang} t={t} />
        </main>

        {/* 끝까지 내리지 않아도 보이게: 화면 오른쪽 아래에 늘 떠 있는 '바당이의 허니-팁!' */}
        <HoneyTipFab t={t} />
        {/* 화면 아래를 걸어 다니는 바당이 — 누르면 일정 짜 주는 대화창(바당이 플래너) */}
        <BadangPlanner lang={lang} />

        <footer className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-2 px-6 py-6 text-sm text-kid-ink/70">
          <span>{t.foot1}</span>
          <span>
            {t.foot2} ·{" "}
            {/* 제주어 뜻은 참고자료(트윈쉽스 R1) 1절의 제주어왓에서 확인하도록 안내 */}
            <a href={REF_LINKS.jejueo} target="_blank" rel="noopener noreferrer" className="text-kid-ink underline underline-offset-2">
              {t.footJejueo}
            </a>
          </span>
          {/* 참고자료(트윈쉽스 R1) 2절 5번: 결과물의 권리 · 회사 활용 동의 */}
          <span className="w-full">{t.footRights}</span>
        </footer>
      </div>
    </div>
  );
}
