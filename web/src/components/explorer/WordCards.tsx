// 핵심 구성 2 — 오늘의 바다 낱말 카드 네 장(장소 · 낱말 · 읽는 법 · 뜻).
// 해녀 삼춘 이야기와 그림 영상은 카드 아래 한 곳(HaenyeoStories)에 모았습니다.
// 🔊 단추를 누르면 바당이가 녹음한 낱말 소리(lib/voice-clip, 없으면 브라우저 음성 WORD_VOICE)로 읽고, 큰 낱말이 통 튀어요(crew-pump).
"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Volume2 } from "lucide-react";
import { HaenyeoStories } from "./HaenyeoStories";
import { updateProgress } from "@/hooks/useProgress";
import { seeWord } from "@/lib/progress";
import { ToolStickerRow } from "./HaenyeoToolStickers";
import { WORD_TONE } from "./wordTone";
import { JEJUEO_LINKS, WORD_VOICE, WORDS } from "@/lib/explorer-data";
import type { UiText } from "@/lib/explorer-i18n";
import type { Lang } from "@/lib/explorer-types";
import { speakKorean, stopSpeaking } from "@/lib/speech";
import { playClip, stopClip, WORD_CLIPS } from "@/lib/voice-clip";

export function WordCards({ lang, t }: { lang: Lang; t: UiText }) {
  const [speaking, setSpeaking] = useState<string | null>(null);
  // 누를 때마다 번호를 올려, 같은 낱말을 또 눌러도 통 튀는 움직임이 처음부터 다시 나오게 합니다.
  const [pump, setPump] = useState<{ word: string; n: number } | null>(null);

  // 화면을 떠나면 읽던 소리를 멈춥니다.
  useEffect(() => () => {
    stopSpeaking();
    stopClip();
  }, []);

  function say(word: string) {
    updateProgress((p) => seeWord(p, word)); // 🔊 로 들어 본 낱말은 탐험 수첩 도감에 채워져요
    setPump((p) => ({ word, n: (p?.n ?? 0) + 1 }));
    const done = () => setSpeaking(null);
    const tts = () => setSpeaking(speakKorean(word, WORD_VOICE, done) ? word : null);
    // 바당이가 녹음한 낱말이 있으면 그 소리로, 못 틀면 브라우저 음성으로
    const clip = WORD_CLIPS[word];
    if (!clip) return tts();
    setSpeaking(word);
    playClip(clip, done, tts);
  }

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
              <span className="rounded-pill bg-kid-ink px-2.5 py-1 text-[17px] text-white">{w.place[lang]}</span>
            </div>
            {/* 제주어 낱말은 번역하지 않고 한국어로 크게, 아래에 그 언어로 읽는 법 */}
            <div lang="ko" className="font-display text-[64px] leading-[0.95]">
              <span key={pump?.word === w.word ? pump.n : 0} className={`inline-block ${pump?.word === w.word ? "crew-pump" : ""}`}>
                {w.word}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xl">{w.reading[lang]}</span>
              {/* 녹음 파일 대신 브라우저 음성이라 제주 억양이 아닌 표준어 억양이에요. 음성이 없는 브라우저면 통 튀기만 해요. */}
              <button
                type="button"
                onClick={() => say(w.word)}
                aria-label={`${w.word} — ${t.listen}`}
                className={`flex h-11 w-11 items-center justify-center rounded-full border-2 border-kid-ink ${
                  speaking === w.word ? "bg-kid-ink text-white" : "bg-white text-kid-ink shadow-pop"
                }`}
              >
                <Volume2 size={20} strokeWidth={2.2} aria-hidden="true" />
              </button>
            </div>
            <div className="rounded-[14px] border-2 border-kid-ink bg-white px-3 py-2.5">
              <div className="text-[17px] text-kid-ink/70">{t.meaningLabel}</div>
              <div className="mt-0.5 text-lg leading-snug">{w.meaning[lang]}</div>
            </div>
            {/* 참고자료(트윈쉽스 R1) 3.6 이야기(해녀 · 원담 · 불턱 · 제주어)와 잇는 한 줄 + 출처 링크 */}
            <div className="mt-auto rounded-[14px] border-2 border-dashed border-kid-ink/60 bg-white/70 px-3 py-2.5">
              <div className="text-[17px] text-kid-ink/70">📜 {t.refLabel}</div>
              <p className="mt-0.5 text-[19px] leading-snug">{w.ref.text[lang]}</p>
              <a href={w.ref.href} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-8 items-center gap-1 text-[17px] text-kid-ink underline underline-offset-2">
                {t.sourceLabel}: {w.ref.source[lang]}
                <ExternalLink size={13} aria-hidden="true" />
              </a>
            </div>
          </article>
        ))}
      </div>
      <HaenyeoStories lang={lang} t={t} />
      {/* 제주어 더 알아보기: 해녀 삼춘 이야기 바로 아래에 글로(공식 안내 칸에서 옮김) */}
      <p className="mt-4 text-base leading-relaxed text-kid-ink/80">
        {t.jejueoMore}{" "}
        {JEJUEO_LINKS.map((l, i) => (
          <span key={l.id}>
            {i > 0 && " · "}
            <a href={l.href} target="_blank" rel="noopener noreferrer" className="text-kid-ink underline underline-offset-2">
              {t[l.id]}
            </a>{" "}
            <span className="text-sm text-kid-ink/60">({t[`${l.id}D`]})</span>
          </span>
        ))}
      </p>
    </section>
  );
}
