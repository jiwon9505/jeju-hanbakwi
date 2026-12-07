"use client";

// 해녀 이모 구름 말풍선의 🔊 단추 — 녹음한 해녀 할머니 목소리(없으면 브라우저 음성 HAENYEO_IMO_VOICE)로 읽어요.
// 음성이 없는 브라우저에서는 눌러도 조용히 아무 일도 하지 않아요(lib/speech.ts).
import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import { HAENYEO_IMO_LINE, HAENYEO_IMO_VOICE } from "@/lib/explorer-data";
import { speakKorean, stopSpeaking } from "@/lib/speech";
import { IMO_CLIP, playClip, stopClip } from "@/lib/voice-clip";

export function HaenyeoImoListen({ label }: { label: string }) {
  const [speaking, setSpeaking] = useState(false);

  // 화면을 떠나면 읽던 소리를 멈춥니다.
  useEffect(() => () => {
    stopSpeaking();
    stopClip();
  }, []);

  function say() {
    const done = () => setSpeaking(false);
    // 녹음한 할머니 목소리로, 못 틀면 브라우저 음성으로
    setSpeaking(true);
    playClip(IMO_CLIP, done, () => setSpeaking(speakKorean(HAENYEO_IMO_LINE, HAENYEO_IMO_VOICE, done)));
  }

  return (
    <button
      type="button"
      onClick={say}
      aria-label={label}
      title={label}
      className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-kid-ink ${
        speaking ? "bg-kid-ink text-white" : "bg-kid-yellow text-kid-ink"
      }`}
    >
      <Volume2 size={18} strokeWidth={2.2} aria-hidden="true" />
    </button>
  );
}
