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

/** 띠리링 — 미션 칸 하나를 채웠을 때. 솔 · 시 · 레 · 높은 솔로 빠르게 올라가는 신나는 소리 */
export const SPARKLE: ChimeNote[] = [
  { midi: 79, at: 0, len: 0.12 },
  { midi: 83, at: 0.06, len: 0.12 },
  { midi: 86, at: 0.12, len: 0.12 },
  { midi: 91, at: 0.18, len: 0.3 },
];

/** 체크리스트 칸이 바뀔 때 낼 소리: 끈 칸은 조용히, 켠 칸은 띠리링, 마지막 칸까지 채우면 박수 */
export function checklistSound(before: boolean[], after: boolean[]): "none" | "tick" | "done" {
  const count = (a: boolean[]) => a.filter(Boolean).length;
  if (count(after) <= count(before)) return "none";
  return after.length > 0 && after.every(Boolean) ? "done" : "tick";
}

export type ClapBurst = { at: number; len: number; gain: number };

/**
 * 박수 — '짝짝 짝짝짝' 리듬을 세 번. 손뼉 하나는 아주 짧은 잡음(노이즈) 터짐이고,
 * 여러 사람이 치는 것처럼 조금씩 어긋난 터짐 3개를 겹쳐요. 같은 값이 나오게 무작위는 쓰지 않아요.
 */
export function clapBursts(rounds = 3): ClapBurst[] {
  const beat = [0, 0.16, 0.42, 0.56, 0.7]; // 짝짝 (쉬고) 짝짝짝
  const roundLen = 0.95;
  const people = [0, 0.011, 0.023]; // 사람마다 살짝 늦게
  const out: ClapBurst[] = [];
  for (let r = 0; r < rounds; r++) {
    for (const b of beat) {
      for (const [k, d] of people.entries()) {
        out.push({ at: r * roundLen + b + d, len: 0.08, gain: 1 - k * 0.25 });
      }
    }
  }
  return out;
}

let noise: AudioBuffer | null = null;

/** 박수 소리. 소리를 못 내는 브라우저에서는 조용히 넘어가요. */
export function playClap(volume = 0.35): void {
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
    if (!noise) {
      noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.1), ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const t0 = ctx.currentTime + 0.02;
    for (const c of clapBursts()) {
      const src = ctx.createBufferSource();
      const band = ctx.createBiquadFilter(); // 손뼉 소리 높이대(1~2kHz)만 남겨요
      const gain = ctx.createGain();
      src.buffer = noise;
      band.type = "bandpass";
      band.frequency.value = 1400;
      band.Q.value = 0.8;
      gain.gain.setValueAtTime(volume * c.gain, t0 + c.at);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + c.at + c.len);
      src.connect(band).connect(gain).connect(ctx.destination);
      src.start(t0 + c.at);
      src.stop(t0 + c.at + c.len + 0.02);
    }
  } catch {
    // Web Audio 를 못 쓰는 브라우저: 소리 없이 화면만
  }
}
