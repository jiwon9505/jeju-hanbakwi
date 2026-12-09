"use client";

// 첫 화면 조립. 고른 언어를 여기서 들고 있다가 각 구역에 넘깁니다.
// 처음에는 시작 화면(ExplorerIntro)이 위를 덮고, 걷히면 아래의 전체 화면을 씁니다.
// 전체 화면을 미리 그려 두는 까닭: #구역 공유 링크가 바로 그 자리로 가고, 자료도 미리 불러오게 하려고요.
import { useCallback, useEffect, useState } from "react";
import { Info, Music, VolumeX } from "lucide-react";
import { AgeButton, AgeDialog } from "./AgePicker";
import { BadangPlanner } from "./BadangPlanner";
import { BottomTabBar } from "./BottomTabBar";
import { BeachCleanupGame } from "./BeachCleanupGame";
import { ClosingSection } from "./ClosingSection";
import { HoneyTipFab } from "./HoneyTipFab";
import { CoastExplorer } from "./CoastExplorer";
import { CrewGrid } from "./CrewGrid";
import { ExplorerIntro } from "./ExplorerIntro";
import { GuardianButton } from "./GuardianSheet";
import { LangSwitch } from "./LangSwitch";
import { Manners } from "./Manners";
import { NotebookButton, NotebookDialog } from "./Notebook";
import { SiteFooter } from "./SiteFooter";
import { SeaLifeCalendar } from "./SeaLifeCalendar";
import { WordCards } from "./WordCards";
import { INTRO_FOCUS_ID, useExplorerIntro } from "@/hooks/useExplorerIntro";
import { useExplorerMusic } from "@/hooks/useExplorerMusic";
import { useAge } from "@/hooks/useAge";
import { NavIcon } from "./NavIcon";
import { htmlLang } from "@/lib/explorer";
import { warmUpVoices } from "@/lib/speech";
import { badangSay } from "@/lib/voice-clip";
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
  const age = useAge(); // 나이대: 처음 한 번 묻고 기기에 저장, 머리말 단추로 바꾸기
  const [notebook, setNotebook] = useState(false); // 탐험 수첩 창

  // 창의 Esc · 초점 효과가 그릴 때마다 다시 돌지 않게 한 번만 만듭니다
  const closeNotebook = useCallback(() => setNotebook(false), []);

  function startExploring() {
    music.playIfWanted(); // 누르는 순간이어야 브라우저가 소리를 허락합니다
    badangSay("go", t.introGo, lang); // 바당이: "좋아, 날 따라와!" (한국어는 녹음)
    intro.start();
  }

  return (
    <div lang={htmlLang(lang)} className={`min-h-screen bg-white pb-[calc(4rem+env(safe-area-inset-bottom))] text-kid-ink md:pb-0 ${LANG_FONT[lang]}`}>
      {intro.phase !== "done" && (
        <ExplorerIntro lang={lang} t={t} leaving={intro.phase === "leaving"} onLang={setLang} onStart={startExploring} />
      )}
      {/* 시작 화면이 떠 있는 동안 뒤의 화면은 누를 수도, 초점이 갈 수도 없게 */}
      <div inert={intro.phase !== "done"}>
        <header className="border-b-[2.5px] border-kid-ink">
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-2 gap-y-3 px-4 py-4 sm:gap-x-3 sm:px-6">
            <a href="#" className="flex shrink-0 items-center gap-2 no-underline sm:gap-2.5">
              <svg width="34" height="34" viewBox="0 0 100 100" aria-hidden="true" className="shrink-0">
                <polygon points="50,0 61,30 95,20 72,46 100,62 66,66 70,100 50,74 30,100 34,66 0,62 28,46 5,20 39,30" fill="var(--color-kid-orange)" />
              </svg>
              <span className="whitespace-nowrap font-display text-2xl">{t.brand}</span>
            </a>
            {/* 휴대폰: 언어 줄이 좁아 탐험 수첩 · 나이대 · 보호자 단추는 이름 줄 오른쪽에 */}
            <div className="flex items-center gap-1 sm:hidden">
              <NotebookButton lang={lang} onClick={() => setNotebook(true)} />
              <AgeButton age={age.age} lang={lang} onClick={age.open} />
              <GuardianButton lang={lang} className="flex" />
            </div>
            {/* 휴대폰(768 미만): 메뉴는 화면 아래 탭(BottomTabBar)으로, 여기엔 언어 · 음악 한 줄 / 넓은 화면: 한 줄에 모두 */}
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <nav aria-label={t.navLabel} className="hidden md:flex md:w-auto md:gap-1.5">
                <a href="#coast" className="flex min-h-11 flex-col items-center justify-center gap-0.5 keep-ko rounded-pill border-2 border-kid-ink px-1 py-1.5 text-center text-[clamp(14px,3.6vw,17px)] leading-tight no-underline sm:flex-row sm:gap-1.5 sm:px-3.5 sm:py-2"><NavIcon name="map" />{t.navCoast}</a>
                <a href="#words" className="flex min-h-11 flex-col items-center justify-center gap-0.5 keep-ko rounded-pill border-2 border-kid-ink px-1 py-1.5 text-center text-[clamp(14px,3.6vw,17px)] leading-tight no-underline sm:flex-row sm:gap-1.5 sm:px-3.5 sm:py-2"><NavIcon name="words" />{t.navWords}</a>
                <a href="#sealife" className="flex min-h-11 flex-col items-center justify-center gap-0.5 keep-ko rounded-pill border-2 border-kid-ink px-1 py-1.5 text-center text-[clamp(14px,3.6vw,17px)] leading-tight no-underline sm:flex-row sm:gap-1.5 sm:px-3.5 sm:py-2"><NavIcon name="sea" />{t.navSea}</a>
                <a href="#manners" className="flex min-h-11 flex-col items-center justify-center gap-0.5 keep-ko rounded-pill border-2 border-kid-ink px-1 py-1.5 text-center text-[clamp(14px,3.6vw,17px)] leading-tight no-underline sm:flex-row sm:gap-1.5 sm:px-3.5 sm:py-2 bg-kid-ink text-white"><NavIcon name="promise" />{t.navManners}</a>
              </nav>
              <div className="flex items-center justify-between gap-2 sm:flex-wrap sm:justify-start sm:gap-3">
              <LangSwitch lang={lang} label={t.langLabel} onChange={setLang} />
              {/* 보호자 한눈 보기: 오늘 신호등 · 안전수칙 · 긴급 전화를 한 창에 */}
              <GuardianButton lang={lang} className="hidden sm:flex" />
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
              <div className="hidden flex-wrap gap-3 sm:flex">
                <NotebookButton lang={lang} onClick={() => setNotebook(true)} />
                <AgeButton age={age.age} lang={lang} onClick={age.open} />
              </div>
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
                className="mb-4 inline-flex min-h-12 items-center gap-1.5 rounded-pill border-2 border-kid-ink bg-white px-3 py-1 text-sm text-kid-ink no-underline"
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
              {/* 이름 아래 한 줄 설명 — '바당(바다) · 비밀 낱말'이 무엇인지 바로 알게 */}
              <p className="mt-3 font-kr-serif text-[clamp(18px,2.4vw,24px)] text-kid-ink/80">{t.heroSub}</p>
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

          <CoastExplorer lang={lang} t={t} age={age.age} onPickAge={age.open} onOpenNotebook={() => setNotebook(true)} />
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
        <BadangPlanner lang={lang} age={age.age} onAge={age.choose} />

        {/* 바닥: 필수 고지 · AI 실사화 이미지 출처 · 참고 출처 · 주의사항을 한곳에 */}
        <SiteFooter lang={lang} t={t} />
        {/* 휴대폰: 앱처럼 아래 탭 다섯 개 */}
        <BottomTabBar lang={lang} t={t} />
      </div>
      {/* 시작 화면이 걷힌 뒤에 한 번: 나이대 고르기(저장된 값이 있으면 뜨지 않아요) */}
      {intro.phase === "done" && age.asking && <AgeDialog age={age.age} lang={lang} onChoose={age.choose} onClose={age.close} />}
      {notebook && <NotebookDialog lang={lang} onClose={closeNotebook} />}
    </div>
  );
}
