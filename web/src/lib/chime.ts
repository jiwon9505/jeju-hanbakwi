// 효과음 — 금어기 퀴즈를 맞히면 '딩동댕', 틀리면 '띠용'. 음원 파일 없이 브라우저 소리(Web Audio)로 만듭니다.
// 음 목록은 순수 값이라 테스트하고, 소리 내기(playChime)는 누르는 순간(클릭) 안에서 불러야 브라우저가 허락해요.
import { midiToHz } from "./explorer-music";

export type ChimeNote = { midi: number; at: number; len: number };

/** 딩(도) · 동(미) · 댕(높은 도, 조금 길게) — 맞았을 때 올라가는 세 음 */
export const DING_DONG_DANG: ChimeNote[] = [
  { midi: 72, at: 0, len: 0.25 },
  { midi: 76, at: 0.18, len: 0.25 },
  { midi: 84, at: 0.36, len: 0.6 },
];

/** 마지막 음이 끝나는 시각(초) */
export function chimeLength(notes: ChimeNote[]): number {
  return notes.reduce((m, n) => Math.max(m, n.at + n.len), 0);
}

let ctx: AudioContext | null = null;

/** 종소리처럼 '띵' 하고 사그라지는 음들을 냅니다. 소리를 못 내는 브라우저에서는 조용히 넘어가요. */
export function playChime(notes: ChimeNote[] = DING_DONG_DANG, volume = 0.18): void {
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
    const t0 = ctx.currentTime + 0.02;
    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = midiToHz(n.midi);
      gain.gain.setValueAtTime(0.0001, t0 + n.at);
      gain.gain.exponentialRampToValueAtTime(volume, t0 + n.at + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + n.at + n.len);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0 + n.at);
      osc.stop(t0 + n.at + n.len + 0.05);
    }
  } catch {
    // Web Audio 를 못 쓰는 브라우저: 소리 없이 화면만
  }
}

/**
 * 띠용 — 틀렸을 때. 낮게 시작해 휙 올라갔다가 떨리며 내려오는 '용수철' 소리.
 * 높이(Hz)와 시각(초)만 담은 값이라 테스트하고, 실제 소리는 playBoing 이 냅니다.
 */
export const BOING = { from: 160, peak: 420, to: 240, rise: 0.12, len: 0.7, wobbleHz: 14, wobbleDepth: 18 };

/** 띠용 소리. 소리를 못 내는 브라우저에서는 조용히 넘어가요. */
export function playBoing(volume = 0.16): void {
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
    const b = BOING;
    const t0 = ctx.currentTime + 0.02;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const wobble = ctx.createOscillator(); // 떨림(비브라토): 높이를 빠르게 살짝 흔들어요
    const wobbleGain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(b.from, t0);
    osc.frequency.exponentialRampToValueAtTime(b.peak, t0 + b.rise);
    osc.frequency.exponentialRampToValueAtTime(b.to, t0 + b.len);
    wobble.frequency.value = b.wobbleHz;
    wobbleGain.gain.value = b.wobbleDepth;
    wobble.connect(wobbleGain).connect(osc.frequency);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + b.len);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    wobble.start(t0);
    osc.stop(t0 + b.len + 0.05);
    wobble.stop(t0 + b.len + 0.05);
  } catch {
    // Web Audio 를 못 쓰는 브라우저: 소리 없이 화면만
  }
}
