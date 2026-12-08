"use client";

// 꼬마 탐험대 시작 화면. 바당이를 누르거나 '탐험 시작'을 누르면 걷히고 전체 화면이 나타납니다.
// 상태(언제 보이고 걷히는지)는 hooks/useExplorerIntro.ts 가 들고, 여기는 그림만 그립니다.
import { useEffect, useRef } from "react";
import { Volume2 } from "lucide-react";
import { IntroBoat } from "./IntroBoat";
import { IntroSky } from "./IntroSky";
import { LangSwitch } from "./LangSwitch";
import type { UiText } from "@/lib/explorer-i18n";
import { badangSay } from "@/lib/voice-clip";
import type { Lang } from "@/lib/explorer-types";

type Props = {
  lang: Lang;
  t: UiText;
  leaving: boolean;
  onLang: (l: Lang) => void;
  onStart: () => void;
};

/** 출항 연출: 에메랄드빛 바다가 차오르고 바당이 배가 왼쪽에서 오른쪽으로 건너갑니다(움직임을 끈 사람은 이 단계를 건너뜀). */
function SailTransition({ text }: { text: string }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-hidden="true">
      <div className="sail-sea absolute inset-0" />
      <div className="sail-boat absolute bottom-[22%] left-0 w-[clamp(240px,34vw,440px)]">
        <div className="sail-bob">
          <IntroBoat className="w-full" bare />
        </div>
      </div>
      <p className="sail-text absolute inset-x-0 bottom-[8%] text-center font-kr-serif text-[16px] text-white">{text}</p>
    </div>
  );
}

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
      {leaving && <SailTransition text={t.sailText} />}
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
        <p className="mt-1 text-center text-base text-kid-ink/75 sm:text-lg">{t.heroSub}</p>

        {/* 말풍선 — 동글동글한 모양 + 꼬불 꼬리 + 반짝 별 · 하트 */}
        <p
          id="intro-hello"
          className="intro-pop relative mt-7 max-w-[440px] keep-ko rounded-[32px] border-[3px] border-kid-ink bg-white px-6 py-4 text-center font-round text-lg leading-snug shadow-pop-lg sm:text-xl"
        >
          {t.introHello}
          {/* 🔊 바당이 말 듣기 — 브라우저는 누르기 전엔 말을 못 하게 해서, 단추로 들려줘요.
              서버 그림과 같도록 늘 그리고, 음성이 없는 브라우저에서는 눌러도 조용히 지나가요. */}
          <button
            type="button"
            onClick={() => badangSay("hello", t.introHello, lang)}
            aria-label={t.introListen}
            className="ml-2 inline-flex h-12 w-12 translate-y-1 items-center justify-center rounded-full border-2 border-kid-ink bg-kid-yellow align-baseline shadow-pop"
          >
            <Volume2 size={18} strokeWidth={2.4} aria-hidden="true" />
          </button>
          <svg aria-hidden="true" viewBox="0 0 24 24" className="absolute -left-3 -top-4 h-8 w-8 -rotate-12">
            <path d="M12 1 L15 9 L23 9 L16.5 14 L19 22 L12 17 L5 22 L7.5 14 L1 9 L9 9 Z" fill="var(--color-kid-yellow)" stroke="var(--color-kid-ink)" strokeWidth="2" strokeLinejoin="round" />
          </svg>
          <svg aria-hidden="true" viewBox="0 0 24 22" className="absolute -right-3 -top-3 h-6 w-6 rotate-12">
            <path d="M12 21 C-4 10 4 -2 12 6 C20 -2 28 10 12 21 Z" fill="var(--color-kid-coral)" stroke="var(--color-kid-ink)" strokeWidth="2" strokeLinejoin="round" />
          </svg>
          {/* 꼬리: 위쪽 선은 그리지 않아 말풍선 테두리와 이어져 보여요 */}
          <svg aria-hidden="true" viewBox="0 0 34 24" className="absolute -bottom-[21px] left-[46%] h-6 w-9">
            <path d="M2 1 Q14 7 10 22 Q22 9 32 1 Z" fill="#fff" stroke="none" />
            <path d="M2 1 Q14 7 10 22 Q22 9 32 1" fill="none" stroke="var(--color-kid-ink)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
          </svg>
        </p>

        {/* 바당이가 말풍선 꼬리 아래에 오도록 간격을 둡니다(모자와 겹치지 않게) */}
        <button
          type="button"
          onClick={onStart}
          aria-label={t.introKidLabel}
          className="intro-kid mt-6 w-[min(84vw,360px,40vh)] cursor-pointer rounded-[28px] bg-transparent p-1"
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
