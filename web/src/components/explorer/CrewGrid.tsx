"use client";

// 크루 카드 네 장. 누르면 녹음한 명랑한 목소리(없으면 브라우저 음성)로 "나는 ○○야!" 하고 제주어 인사를 읽어 줍니다(크루마다 다른 귀여운 목소리).
import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import { CrewCharacter } from "./Characters";
import { CREW_ORDER, CREW_SPEECH } from "@/lib/explorer-data";
import { CREW_TEXT, type UiText } from "@/lib/explorer-i18n";
import type { CrewId, Lang } from "@/lib/explorer-types";
import { introLine } from "@/lib/explorer";
import { speakKorean, stopSpeaking } from "@/lib/speech";
import { CREW_CLIPS, CREW_PLAYBACK, playClip, stopClip } from "@/lib/voice-clip";

const CARD_STYLE: Record<CrewId, string> = {
  tewagi: "bg-kid-yellow -rotate-2",
  gujaengi: "bg-kid-lime rotate-2",
  sungsungi: "bg-kid-mint rotate-[1.5deg]",
  sumbi: "bg-kid-coral -rotate-[1.5deg]",
};

export function CrewGrid({ lang, t }: { lang: Lang; t: UiText }) {
  const [speaking, setSpeaking] = useState<CrewId | null>(null);
  // 누를 때마다 캐릭터가 '퐁' 하고 펌핑. 같은 카드를 또 눌러도 다시 움직이게 번호를 올려 그림을 새로 그립니다.
  const [pump, setPump] = useState<{ id: CrewId; n: number } | null>(null);

  // 화면을 떠나면 말하던 것을 멈춥니다.
  useEffect(() => () => {
    stopSpeaking();
    stopClip();
  }, []);

  function greet(id: CrewId) {
    setPump((p) => ({ id, n: (p?.n ?? 0) + 1 }));
    const voice = CREW_SPEECH[id];
    const done = () => setSpeaking(null);
    // 녹음한 크루 목소리로, 못 틀면 브라우저 음성으로
    setSpeaking(id);
    playClip(CREW_CLIPS[id], done, () => setSpeaking(speakKorean(introLine(voice.name, voice.text), voice, done) ? id : null), CREW_PLAYBACK[id]);
  }

  return (
    <div className="min-w-0 flex-[1_1_440px]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-display text-[26px]">{t.crewTitle}</span>
        <span className="text-sm text-kid-ink/70">{t.crewSub}</span>
      </div>
      {/* 카드가 232px 보다 좁아지면 한 줄에 하나씩 — 역할 줄이 두 줄로 꺾이거나 카드 밖으로 나가지 않게 */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(232px,1fr))] gap-4">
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
              <span
                key={pump?.id === id ? pump.n : 0}
                className={`inline-flex shrink-0 ${pump?.id === id ? "crew-pump" : ""}`}
              >
                <CrewCharacter id={id} size={80} />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-[26px] leading-tight">
                  {name}{" "}
                  {sub && (
                    <span lang="ko" className="font-kid text-[17px] font-normal">
                      {sub}
                    </span>
                  )}
                </span>
                {/* 역할("암호 해독 · 서쪽 해안")은 자간을 조금 좁혀 한 줄로. 영어도 한국어와 같은 크기 —
                    더 길어서 칸이 모자라면 글자를 줄이지 않고 줄을 바꿉니다 */}
                <span className={`block text-[17px] sm:tracking-[-0.04em] ${lang === "en" ? "" : "sm:whitespace-nowrap"}`}>{role}</span>
                <span className="mt-1 block font-round text-[19px]">{quote}</span>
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
