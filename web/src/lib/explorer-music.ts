// 꼬마 탐험대 배경음악 악보. 가사 없는 짧은 반복곡을 직접 지었습니다(저작권 걱정 없음).
// 음원 파일 없이 브라우저가 이 악보를 보고 소리를 만듭니다(hooks/useExplorerMusic.ts).
// 도 장조 5음계(도 레 미 솔 라)만 써서 어느 음이 겹쳐도 맑게 들리고, 화음은 C – Am – Dm – G 를 두 번 돕니다.

export type Voice = "melody" | "bass";

export type NoteEvent = {
  voice: Voice;
  midi: number; // 60 = 가운데 도
  start: number; // 박 (0 부터)
  beats: number; // 길이(박)
};

export const BPM = 96;
export const BEATS_PER_BAR = 4;

// [음, 박] — 8마디. 파도처럼 오르내리는 선율
const G4 = 67, A4 = 69;
const C5 = 72, D5 = 74, E5 = 76, G5 = 79, A5 = 81, C6 = 84;
export const MELODY_BARS: [number, number][][] = [
  [[E5, 1], [G5, 1], [A5, 0.5], [G5, 0.5], [E5, 1]],
  [[C5, 1], [E5, 0.5], [D5, 0.5], [C5, 2]],
  [[A4, 1], [C5, 1], [D5, 0.5], [E5, 0.5], [D5, 1]],
  [[D5, 1], [G4, 0.5], [A4, 0.5], [D5, 2]],
  [[E5, 0.5], [G5, 0.5], [C6, 1], [A5, 1], [G5, 1]],
  [[A5, 0.5], [G5, 0.5], [E5, 1], [C5, 2]],
  [[A4, 1], [C5, 0.5], [D5, 0.5], [E5, 1], [G5, 1]],
  [[D5, 1], [E5, 0.5], [D5, 0.5], [C5, 2]],
];

// 마디마다 화음의 바탕음(낮은 음): C, A, D, G 를 두 번
const C3 = 48, A2 = 45, D2 = 38, G2 = 43;
const BASS_ROOTS = [C3, A2, D2, G2, C3, A2, D2, G2];

/** 한 바퀴 악보를 시간 순서의 음 목록으로 펼칩니다. */
export function buildLoop(): NoteEvent[] {
  const events: NoteEvent[] = [];
  MELODY_BARS.forEach((bar, i) => {
    let beat = i * BEATS_PER_BAR;
    for (const [midi, beats] of bar) {
      events.push({ voice: "melody", midi, start: beat, beats });
      beat += beats;
    }
    // 베이스는 1·3박에 '둥- 둥-'
    events.push({ voice: "bass", midi: BASS_ROOTS[i], start: i * BEATS_PER_BAR, beats: 2 });
    events.push({ voice: "bass", midi: BASS_ROOTS[i] + 7, start: i * BEATS_PER_BAR + 2, beats: 2 });
  });
  return events.sort((a, b) => a.start - b.start);
}

/** 한 바퀴의 박 수 */
export function loopBeats(): number {
  return MELODY_BARS.length * BEATS_PER_BAR;
}

/** 박 → 초 */
export function beatsToSeconds(beats: number, bpm = BPM): number {
  return (beats * 60) / bpm;
}

/** 음 번호 → 진동수(Hz). 69(라) = 440Hz */
export function midiToHz(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

/** 도 장조 5음계(도 레 미 솔 라)인지 */
export function isPentatonic(midi: number): boolean {
  return [0, 2, 4, 7, 9].includes(((midi % 12) + 12) % 12);
}
