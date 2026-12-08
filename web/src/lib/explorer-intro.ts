// 꼬마 탐험대 시작 화면의 판단을 모은 순수 함수. 화면 없이 테스트할 수 있게 훅에서 빼 두었습니다.

/** 첫 화면에서 주소의 #구역 으로 바로 갈 수 있는 구역 id */
/** 바당이의 허니-팁 자리. 떠 있는 단추 · 바로가기 주소(#honey-tip)가 씁니다 */
export const HONEY_TIP_ID = "honey-tip";
export const SECTION_IDS = ["coast", "words", "sealife", "manners", "game", HONEY_TIP_ID] as const;

/** 시작 화면 → (나가는 움직임) → 전체 화면 */
export type IntroPhase = "intro" | "leaving" | "done";

/** 나가는 움직임(바다 풍경 위로 갈매기 · 돌고래와 함께 바당이 배가 건너가는 출항 연출) 시간. globals.css 의 .intro-leave 시간과 맞춥니다. */
export const INTRO_LEAVE_MS = 2600;

/** 주소의 #해시가 첫 화면의 구역을 가리키면 그 id, 아니면 null */
export function sectionFromHash(hash: string, ids: readonly string[] = SECTION_IDS): string | null {
  const id = decodeURIComponent(hash.replace(/^#/, "")).trim();
  return ids.includes(id) ? id : null;
}

/** 공유 링크(#coast 등)로 들어오면 시작 화면을 건너뜁니다. 링크가 시작 화면에 막히지 않게 하려고요. */
export function initialPhase(hash: string): IntroPhase {
  return sectionFromHash(hash) ? "done" : "intro";
}

/** '탐험 시작'을 누르면: 움직임을 끈 사람은 바로 열고, 아니면 나가는 움직임을 거칩니다. */
export function startPhase(phase: IntroPhase, reducedMotion: boolean): IntroPhase {
  if (phase !== "intro") return phase; // 두 번 눌러도 처음부터 다시 하지 않게
  return reducedMotion ? "done" : "leaving";
}

/** 시작 화면 바탕에서 이 키를 누르면 시작합니다. (단추 위에서는 단추가 스스로 처리) */
export function isStartKey(key: string): boolean {
  return key === "Enter" || key === " " || key === "Spacebar";
}
