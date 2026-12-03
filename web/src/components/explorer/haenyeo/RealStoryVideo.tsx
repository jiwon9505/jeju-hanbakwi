// 실사 AI 영상 플레이어 — 브라우저 기본 재생기(controls)를 그대로 써요.
// 한국어 자막과 'AI 생성 영상' 표시는 영상 안에 이미 박혀 있고, 아래에 글로도 한 번 더 밝혀요(참고자료 R1).
// 다른 언어 화면에서는 그 언어 번역 자막(.vtt)을 켜 둔 채로 틀어요 — 박힌 한국어 자막과 겹치지 않게 위쪽에 떠요.
"use client";

import { X } from "lucide-react";
import { CAPTION_LABEL, storyCaption } from "@/lib/explorer-data";
import type { UiText } from "@/lib/explorer-i18n";
import type { Lang } from "@/lib/explorer-types";

interface Props {
  src: string;
  word: string;
  lang: Lang;
  t: UiText;
  onClose: () => void;
}

export function RealStoryVideo({ src, word, lang, t, onClose }: Props) {
  const caption = storyCaption(src, lang);
  return (
    <div role="group" aria-label={`${word} — ${t.videoLabel}`} className="flex flex-col gap-2.5 rounded-[16px] border-2 border-kid-ink bg-white p-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm text-kid-ink/70">{t.videoLabel}</span>
        <button type="button" onClick={onClose} aria-label={t.videoClose} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-kid-ink bg-white">
          <X size={18} strokeWidth={2.6} aria-hidden="true" />
        </button>
      </div>
      <video src={src} controls playsInline preload="metadata" className="block aspect-video w-full rounded-[12px] border-2 border-kid-ink bg-kid-ink">
        {caption && lang !== "ko" && <track kind="subtitles" src={caption} srcLang={lang} label={CAPTION_LABEL[lang]} default />}
      </video>
      {/* AI 영상 표시 · 제주어 대사 확인 · 과제 목적 외 사용 제한을 함께 */}
      <div className="flex flex-col gap-0.5 text-xs leading-snug text-kid-ink/60">
        <p>{t.videoAi}</p>
        <p>{t.videoJejueo}</p>
        <p>{t.aiUse}</p>
      </div>
    </div>
  );
}
