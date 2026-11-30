"use client";

// 크루 카드 네 장. 누르면 브라우저 음성으로 제주어 인사를 읽어 줍니다.
import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import { CrewCharacter } from "./Characters";
import { CREW_ORDER, CREW_SPEECH } from "@/lib/explorer-data";
import { CREW_TEXT, type UiText } from "@/lib/explorer-i18n";
import type { CrewId, Lang } from "@/lib/explorer-types";
import { speakKorean, stopSpeaking } from "@/lib/speech";

const CARD_STYLE: Record<CrewId, string> = {
  tewagi: "bg-kid-yellow -rotate-2",
  gujaengi: "bg-kid-lime rotate-2",
  sungsungi: "bg-kid-mint rotate-[1.5deg]",
  sumbi: "bg-kid-coral -rotate-[1.5deg]",
};

export function CrewGrid({ lang, t }: { lang: Lang; t: UiText }) {
  const [speaking, setSpeaking] = useState<CrewId | null>(null);

  // 화면을 떠나면 말하던 것을 멈춥니다.
  useEffect(() => stopSpeaking, []);

  function greet(id: CrewId) {
    const voice = CREW_SPEECH[id];
    const started = speakKorean(voice.text, voice, () => setSpeaking(null));
    setSpeaking(started ? id : null);
  }

  return (
    <div className="min-w-0 flex-[1_1_440px]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-display text-[22px]">{t.crewTitle}</span>
        <span className="text-sm text-kid-ink/70">{t.crewSub}</span>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
        {CREW_ORDER.map((id) => {
          const { name, sub, role, quote } = CREW_TEXT[lang][id];
          const on = speaking === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => greet(id)}
              aria-label={`${name} — ${t.crewListen}`}
              className={`relative flex w-full items-center gap-2.5 rounded-[20px] border-[2.5px] border-kid-ink px-3.5 pb-3.5 pt-2.5 text-left ${CARD_STYLE[id]} ${
                on ? "ring-4 ring-white outline-[3px] outline-kid-ink outline" : "shadow-pop"
              }`}
            >
              <CrewCharacter id={id} />
              <span className="min-w-0">
                <span className="block font-display text-[26px] leading-tight">
                  {name}{" "}
                  {sub && (
                    <span lang="ko" className="font-kid text-[13px] font-normal">
                      {sub}
                    </span>
                  )}
                </span>
                <span className="block text-sm">{role}</span>
                <span className="mt-1 block font-round text-[15px]">{quote}</span>
              </span>
              <span
                aria-hidden="true"
                className={`absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border-2 border-kid-ink ${
                  on ? "bg-kid-ink text-white" : "bg-white text-kid-ink"
                }`}
              >
                <Volume2 size={16} strokeWidth={2.6} />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
