// 낱말 카드 아래 한 곳에 모은 해녀 삼춘 이야기. 낱말 단추로 이야기를 고르고, 그 자리에서 그림 영상을 봅니다.
// 카드마다 이야기를 넣으면 카드가 길어져서, 이야기는 여기 한 군데에만 둡니다.
// 바탕은 고른 낱말 카드 색의 옅은(파스텔) 색이라, 어느 카드의 이야기인지 색으로도 짝이 보입니다.
"use client";

import { useState } from "react";
import { Clapperboard } from "lucide-react";
import { RealStoryVideo } from "./haenyeo/RealStoryVideo";
import { StoryPlayer } from "./haenyeo/StoryPlayer";
import { ToolSticker } from "./HaenyeoToolStickers";
import { WORD_TONE, WORD_TONE_LIGHT } from "./wordTone";
import { REAL_STORY_VIDEOS, WORDS } from "@/lib/explorer-data";
import type { UiText } from "@/lib/explorer-i18n";
import type { Lang } from "@/lib/explorer-types";

export function HaenyeoStories({ lang, t }: { lang: Lang; t: UiText }) {
  const [picked, setPicked] = useState(0);
  // 한 번에 영상 하나만(소리 읽기가 겹치지 않게). 다른 이야기를 고르면 닫힙니다.
  const [open, setOpen] = useState(false);
  const w = WORDS[picked];

  function pick(i: number) {
    setPicked(i);
    setOpen(false);
  }

  function close() {
    setOpen(false);
    // 닫으면 포커스를 '영상 보기' 버튼으로 돌려 키보드 사용자가 길을 잃지 않게
    document.getElementById(`story-open-${w.video}`)?.focus();
  }

  return (
    <div className={`relative mt-8 rounded-[22px] border-[2.5px] border-kid-ink p-5 text-kid-ink shadow-pop-lg sm:p-6 ${WORD_TONE_LIGHT[w.tone]}`}>
      {/* 묶음 오른쪽 위 모서리에 붙인 테왁 · 망사리 스티커 */}
      <div className="absolute -right-3 -top-10 sm:right-10">
        <ToolSticker id="tewak" lang={lang} tilt={13} size={90} lift={-4} />
      </div>
      <h3 className="font-display text-[clamp(24px,3vw,32px)] leading-tight">{t.storyLabel}</h3>
      <div role="group" aria-label={t.storyLabel} className="mt-4 grid grid-cols-4 gap-2 sm:flex sm:flex-wrap">
        {WORDS.map((x, i) => (
          <button
            key={x.word}
            type="button"
            lang="ko"
            aria-pressed={i === picked}
            onClick={() => pick(i)}
            className={`min-h-11 whitespace-nowrap rounded-pill border-2 px-1 text-base sm:px-4 sm:text-lg border-kid-ink ${i === picked ? `${WORD_TONE[x.tone]} shadow-pop` : "bg-white"}`}
          >
            {x.word}
          </button>
        ))}
      </div>

      <div className="mt-5 grid items-start gap-5 md:grid-cols-2">
        <div>
          <div lang="ko" className="font-display text-4xl">{w.word}</div>
          <p className="mt-2 text-lg leading-relaxed">{w.story[lang]}</p>
          <button
            id={`story-open-${w.video}`}
            type="button"
            aria-expanded={open}
            onClick={() => (open ? close() : setOpen(true))}
            className="mt-4 flex min-h-11 items-center justify-center gap-2 rounded-pill border-2 border-kid-ink bg-kid-yellow px-5 py-2 text-base text-kid-ink shadow-pop"
          >
            <Clapperboard size={20} strokeWidth={2.4} aria-hidden="true" />
            {open ? t.videoClose : t.videoOpen}
          </button>
        </div>
        {open && (
          <div>
            {/* 실사 AI 영상이 있으면 그것을, 없으면 그림 영상을 틀어요 */}
            {REAL_STORY_VIDEOS[w.video] ? (
              <RealStoryVideo key={w.video} src={REAL_STORY_VIDEOS[w.video] as string} word={w.word} lang={lang} t={t} onClose={close} />
            ) : (
              <StoryPlayer key={w.video} id={w.video} word={w.word} lang={lang} t={t} onClose={close} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
