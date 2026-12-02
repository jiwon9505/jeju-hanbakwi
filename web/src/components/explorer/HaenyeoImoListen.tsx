"use client";

// 해녀 이모 구름 말풍선의 🔊 단추 — 제주어 말을 해녀 할머니 목소리(여자 음성 · 낮고 느리게, HAENYEO_IMO_VOICE)로 읽어요.
// 음성이 없는 브라우저에서는 눌러도 조용히 아무 일도 하지 않아요(lib/speech.ts).
import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import { HAENYEO_IMO_LINE, HAENYEO_IMO_VOICE } from "@/lib/explorer-data";
import { speakKorean, stopSpeaking } from "@/lib/speech";

export function HaenyeoImoListen({ label }: { label: string }) {
  const [speaking, setSpeaking] = useState(false);

  // 화면을 떠나면 읽던 소리를 멈춥니다.
  useEffect(() => stopSpeaking, []);

  function say() {
    setSpeaking(speakKorean(HAENYEO_IMO_LINE, HAENYEO_IMO_VOICE, () => setSpeaking(false)));
  }

  return (
    <button
      type="button"
      onClick={say}
      aria-label={label}
      title={label}
      className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-kid-ink ${
        speaking ? "bg-kid-ink text-white" : "bg-kid-yellow text-kid-ink"
      }`}
    >
      <Volume2 size={18} strokeWidth={2.2} aria-hidden="true" />
    </button>
  );
}
