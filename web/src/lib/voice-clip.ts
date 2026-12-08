// 바당이 녹음 소리. 브라우저 음성(TTS)은 표준어 억양이라, 한국어 화면에서는 사용자가 녹음한 바당이 목소리를 틀어요.
// 녹음은 docs/voice-script.md 의 글과 같고, 조금 빠르고 높게(귀엽게) 다듬었어요.
// 파일을 못 틀면(오래된 브라우저 · 파일 없음) 원래처럼 브라우저 음성으로 읽어요 — 화면이 조용히 죽지 않게.
import { BADANG_VOICE } from "./explorer-data";
import { SPEECH_LANG } from "./explorer";
import type { CrewId, Lang } from "./explorer-types";
import { speakText } from "./speech";

const DIR = "/voice/badang";

/** 바당이 인사: 시작 화면 🔊 · '탐험 시작' · 맨 끝 마무리 인사 */
export const BADANG_CLIPS = {
  hello: `${DIR}/hello.mp3`,
  go: `${DIR}/go.mp3`,
  bye: `${DIR}/bye.wav`, // 제주어 마무리 인사 새 녹음(WAV, 2026-12-04)
} as const;
export type BadangClip = keyof typeof BADANG_CLIPS;

/** 오늘의 바다 낱말 카드 🔊 — 낱말은 번역하지 않으니 어느 언어 화면에서든 녹음을 틀어요 */
export const WORD_CLIPS: Record<string, string> = {
  불턱: `${DIR}/word-bulteok.mp3`,
  테왁: `${DIR}/word-tewak.mp3`,
  구쟁기: `${DIR}/word-gujaengi.mp3`,
  물질: `${DIR}/word-muljil.mp3`,
};

/** 크루 자기소개("나는 ○○야! …") — 명랑하게(1.08배 · 음높이 1.12). 크루 인사는 한국어라 어느 언어 화면에서든 */
export const CREW_CLIPS: Record<CrewId, string> = {
  tewagi: "/voice/crew/tewagi.wav",
  gujaengi: "/voice/crew/gujaengi.wav",
  sumbi: "/voice/crew/sumbi.mp3",
  sungsungi: "/voice/crew/sungsungi.mp3",
};

/**
 * 같은 녹음 목소리라도 크루마다 조금씩 다르게 들리도록 재생 속도(음높이도 함께 달라져요)를 달리 줍니다.
 * 구쟁이 — 제일 높고 앙증맞게, 숨비 — 빠르고 신나게, 테왁이 — 그대로, 숭숭이 — 낮고 느긋하게
 */
export const CREW_PLAYBACK: Record<CrewId, number> = { tewagi: 1.0, gujaengi: 1.14, sumbi: 1.07, sungsungi: 0.92 };

/** 해녀 이모 말풍선 "눈으로만 봅서예! 손은 대지 맙서~" — 할머니 목소리(음높이 0.86 · 떨림) */
export const IMO_CLIP = "/voice/imo/line.mp3";

let current: HTMLAudioElement | null = null;

/** 녹음을 틀어요. 틀지 못하면 onFail 을 불러요(브라우저 음성으로 대신 읽게). */
export function playClip(src: string, onEnd: () => void, onFail: () => void, rate = 1): void {
  stopClip();
  if (typeof Audio === "undefined") return onFail();
  const audio = new Audio(src);
  current = audio;
  audio.preservesPitch = false; // 빠르기와 함께 높이도 달라지게(목소리 결이 달라 보이게)
  audio.playbackRate = rate;
  audio.onended = () => {
    if (current === audio) current = null;
    onEnd();
  };
  audio.play().catch(() => {
    if (current === audio) current = null;
    onFail();
  });
}

export function stopClip(): void {
  current?.pause();
  current = null;
}

/** 글을 고쳐서 녹음이 옛 대사로 남은 인사. 새 녹음이 오기 전까지는 글과 소리가 다르지 않게 브라우저 음성으로 읽어요.
 *  지금은 없음 — bye 는 제주어 새 녹음(bye.wav)으로 바꿔서 뺐어요(2026-12-04). */
export const OUTDATED_CLIPS: ReadonlySet<BadangClip> = new Set<BadangClip>();

/** 이 인사를 녹음으로 틀지: 한국어 화면이고 녹음이 지금 글과 같을 때만 */
export function usesRecording(clip: BadangClip, lang: Lang): boolean {
  return lang === "ko" && !OUTDATED_CLIPS.has(clip);
}

/** 바당이가 말해요: 한국어 화면은 녹음, 다른 언어(또는 녹음이 옛 대사인 인사)는 브라우저 음성 */
export function badangSay(clip: BadangClip, text: string, lang: Lang): void {
  const tts = () => speakText(text, SPEECH_LANG[lang], BADANG_VOICE, () => {});
  if (usesRecording(clip, lang)) playClip(BADANG_CLIPS[clip], () => {}, tts);
  else tts();
}
