"use client";

// 꼬마 탐험대 시작 화면. 바당이를 누르거나 '탐험 시작'을 누르면 걷히고 전체 화면이 나타납니다.
// 상태(언제 보이고 걷히는지)는 hooks/useExplorerIntro.ts 가 들고, 여기는 그림만 그립니다.
import { useEffect, useRef } from "react";
import { IntroBoat } from "./IntroBoat";
import { IntroSky } from "./IntroSky";
import { LangSwitch } from "./LangSwitch";
import type { UiText } from "@/lib/explorer-i18n";
import type { Lang } from "@/lib/explorer-types";

type Props = {
  lang: Lang;
  t: UiText;
  leaving: boolean;
  onLang: (l: Lang) => void;
  onStart: () => void;
};

export function ExplorerIntro({ lang, t, leaving, onLang, onStart }: Props) {
  const startRef = useRef<HTMLButtonElement>(null);

  // 열리자마자 Enter · Space 로 바로 시작할 수 있게 '탐험 시작' 단추에 초점
  useEffect(() => {
    startRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="intro-title"
      aria-describedby="intro-hello"
      className={`intro-screen fixed inset-0 z-50 overflow-y-auto overflow-x-hidden bg-kid-sea-light ${leaving ? "intro-leave" : ""}`}
    >
      {/* 밝은 하늘: 해 · 구름 · 새 · 비행기 (꾸밈) */}
      <IntroSky />
      <div className="relative flex min-h-full flex-col items-center px-4 pb-36 pt-4 sm:px-6">
        <div className="flex w-full max-w-[1200px] justify-end">
          <LangSwitch lang={lang} label={t.langLabel} onChange={onLang} />
        </div>

        <h2 id="intro-title" className="mt-4 text-center font-display text-[clamp(40px,9vw,76px)] leading-none">
          {t.brand}
        </h2>
        <p className="mt-2 text-center font-kr-serif text-xl sm:text-2xl">
          {t.heroTitle1} {t.heroTitle2}
        </p>

        {/* 말풍선 */}
        <p
          id="intro-hello"
          className="intro-pop relative mt-6 max-w-[420px] rounded-[18px] border-[2.5px] border-kid-ink bg-white px-5 py-3 text-center font-round text-lg leading-snug shadow-pop sm:text-xl"
        >
          {t.introHello}
          <span aria-hidden="true" className="absolute -bottom-[11px] left-1/2 h-5 w-5 -translate-x-1/2 rotate-45 border-b-[2.5px] border-r-[2.5px] border-kid-ink bg-white" />
        </p>

        <button
          type="button"
          onClick={onStart}
          aria-label={t.introKidLabel}
          className="intro-kid mt-2 w-[min(84vw,360px,40vh)] cursor-pointer rounded-[28px] bg-transparent p-1"
        >
          <IntroBoat className="h-auto w-full" />
        </button>

        <button
          ref={startRef}
          type="button"
          onClick={onStart}
          className="mt-4 rounded-[16px] border-[2.5px] border-kid-ink bg-kid-orange px-8 py-4 font-display text-2xl text-white shadow-pop-lg active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
        >
          {t.introStart}
        </button>
        <p className="mt-3 text-center text-base text-kid-ink/70">{t.introHint}</p>
        {/* 바닥의 파도 — 꾸밈 그림 */}
        <svg viewBox="0 0 1200 140" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 h-32 w-full">
          <path className="intro-tide" d="M0 60 Q75 30 150 60 T300 60 T450 60 T600 60 T750 60 T900 60 T1050 60 T1200 60 T1350 60 V140 H0 Z" fill="var(--color-kid-mint)" stroke="var(--color-kid-ink)" strokeWidth="4" />
          <path d="M0 92 Q100 70 200 92 T400 92 T600 92 T800 92 T1000 92 T1200 92 V140 H0 Z" fill="var(--color-kid-blue)" stroke="var(--color-kid-ink)" strokeWidth="4" />
          <circle className="intro-bubble" cx="180" cy="118" r="7" fill="#fff" stroke="var(--color-kid-ink)" strokeWidth="3" />
          <circle className="intro-bubble intro-bubble-late" cx="960" cy="122" r="5" fill="#fff" stroke="var(--color-kid-ink)" strokeWidth="3" />
        </svg>
      </div>
    </div>
  );
}
