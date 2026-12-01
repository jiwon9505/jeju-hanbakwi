// 해녀 삼춘 그림 영상 플레이어 — 그림(SVG 장면) + 자막 + 재생 버튼.
// 동영상 파일 없이, 컷마다 그림을 바꾸고 그림 속 움직임은 globals.css 의 .st-* 애니메이션이 맡습니다.
"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Pause, Play, RotateCcw, SkipBack, SkipForward, Volume2, VolumeX, X } from "lucide-react";
import { useStoryPlayer } from "@/hooks/useStoryPlayer";
import { htmlLang } from "@/lib/explorer";
import { STORY_CAPTIONS, type UiText } from "@/lib/explorer-i18n";
import type { Lang, StoryId } from "@/lib/explorer-types";
import { canSpeak, speakText, stopSpeaking } from "@/lib/speech";
import { evenShots, formatClock } from "@/lib/story-timeline";
import { BulteokScene } from "./BulteokScene";
import { GaetgeotScene } from "./GaetgeotScene";
import { GujaengiScene } from "./GujaengiScene";
import { TewakScene } from "./TewakScene";

const SCENES: Record<StoryId, (p: { shot: number }) => ReactNode> = {
  bulteok: BulteokScene,
  tewak: TewakScene,
  gujaengi: GujaengiScene,
  gaetgeot: GaetgeotScene,
};

// 컷 수 = 자막 줄 수. 모듈에서 한 번만 만들어 재생 시계가 다시 걸리지 않게 합니다.
const SHOTS: Record<StoryId, number[]> = {
  bulteok: evenShots(STORY_CAPTIONS.bulteok.ko.length),
  tewak: evenShots(STORY_CAPTIONS.tewak.ko.length),
  gujaengi: evenShots(STORY_CAPTIONS.gujaengi.ko.length),
  gaetgeot: evenShots(STORY_CAPTIONS.gaetgeot.ko.length),
};

const SPEECH_LANG: Record<Lang, string> = { ko: "ko-KR", en: "en-US", ja: "ja-JP", zh: "zh-TW" };
const BTN = "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-kid-ink";

interface Props {
  id: StoryId;
  word: string;
  lang: Lang;
  t: UiText;
  onClose: () => void;
}

export function StoryPlayer({ id, word, lang, t, onClose }: Props) {
  const shots = SHOTS[id];
  const player = useStoryPlayer(shots);
  const [readAloud, setReadAloud] = useState(false);
  const playBtn = useRef<HTMLButtonElement>(null);
  const caption = STORY_CAPTIONS[id][lang][player.shot];
  const Scene = SCENES[id];

  // 열리면 재생 버튼으로 포커스 — 키보드 사용자가 바로 조작할 수 있게
  useEffect(() => playBtn.current?.focus(), []);

  // 자막 읽어 주기: 컷이 바뀔 때마다 그 컷의 자막을 읽고, 멈추거나 닫으면 그칩니다.
  useEffect(() => {
    if (!readAloud || !player.playing) return;
    speakText(caption, SPEECH_LANG[lang], { pitch: 1.1, rate: 0.95 }, () => {});
    return stopSpeaking;
  }, [readAloud, player.playing, caption, lang, player.seek]);

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const onButton = (e.target as HTMLElement).tagName === "BUTTON";
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowRight") player.step(1);
    else if (e.key === "ArrowLeft") player.step(-1);
    else if (e.key === "Home") player.restart();
    else if (e.key === "k" || (e.key === " " && !onButton)) player.toggle(); // 버튼 위 스페이스는 그 버튼을 누름
    else return;
    e.preventDefault();
  }

  const label = `${word} — ${t.videoLabel}`;
  return (
    <div role="group" aria-label={label} onKeyDown={onKey} className="flex flex-col gap-2.5 rounded-[16px] border-2 border-kid-ink bg-white p-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm text-kid-ink/70">{t.videoLabel}</span>
        <button type="button" onClick={onClose} aria-label={t.videoClose} className={`${BTN} bg-white`}>
          <X size={18} strokeWidth={2.6} aria-hidden="true" />
        </button>
      </div>

      {/* 그림 — 눌러도 재생 · 일시정지 */}
      <div
        className="story-stage cursor-pointer overflow-hidden rounded-[12px] border-2 border-kid-ink"
        data-paused={!player.playing}
        onClick={player.toggle}
        aria-hidden="true"
      >
        <svg key={`${player.shot}-${player.seek}`} viewBox="0 0 320 180" className="block h-auto w-full">
          <Scene shot={player.shot} />
        </svg>
      </div>

      {/* 자막 — 그림에 보이는 것을 말하므로 화면 읽기 프로그램에도 장면 설명이 됩니다 */}
      <p aria-live="polite" lang={htmlLang(lang)} className="min-h-[3.2em] rounded-[10px] bg-kid-ink px-3 py-2 text-base leading-snug text-white">
        {caption}
      </p>

      <div className="flex items-center gap-2">
        <div className="story-progress-track h-3 min-w-0 flex-1 overflow-hidden rounded-pill border-2 border-kid-ink bg-kid-sky" aria-hidden="true">
          <div className="story-progress h-full bg-kid-orange transition-[width] duration-100 ease-linear" style={{ width: `${player.progress * 100}%` }} />
        </div>
        <span className="shrink-0 text-xs tabular-nums text-kid-ink/70">
          {t.videoShot} {player.shot + 1}/{shots.length} · {formatClock(player.elapsed)}/{formatClock(player.total)}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <button type="button" onClick={() => player.step(-1)} aria-label={t.videoPrev} className={`${BTN} bg-white`}>
          <SkipBack size={18} strokeWidth={2.4} aria-hidden="true" />
        </button>
        <button
          ref={playBtn}
          type="button"
          onClick={player.toggle}
          aria-label={player.playing ? t.videoPause : player.ended ? t.videoReplay : t.videoPlay}
          className={`${BTN} bg-kid-orange text-white`}
        >
          {player.playing ? <Pause size={18} strokeWidth={2.6} aria-hidden="true" /> : player.ended ? <RotateCcw size={18} strokeWidth={2.6} aria-hidden="true" /> : <Play size={18} strokeWidth={2.6} aria-hidden="true" />}
        </button>
        <button type="button" onClick={() => player.step(1)} aria-label={t.videoNext} className={`${BTN} bg-white`}>
          <SkipForward size={18} strokeWidth={2.4} aria-hidden="true" />
        </button>
        <button type="button" onClick={player.restart} aria-label={t.videoReplay} className={`${BTN} bg-white`}>
          <RotateCcw size={18} strokeWidth={2.4} aria-hidden="true" />
        </button>
        {canSpeak() && (
          <button type="button" onClick={() => setReadAloud((v) => !v)} aria-pressed={readAloud} aria-label={t.videoReadAloud} className={`${BTN} ${readAloud ? "bg-kid-yellow" : "bg-white"}`}>
            {readAloud ? <Volume2 size={18} strokeWidth={2.4} aria-hidden="true" /> : <VolumeX size={18} strokeWidth={2.4} aria-hidden="true" />}
          </button>
        )}
      </div>
      <p className="text-xs text-kid-ink/60">{t.videoKeys}</p>
    </div>
  );
}
