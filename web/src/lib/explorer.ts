// 첫 화면의 계산 — 화면 없이 테스트할 수 있게 순수 함수로 모았습니다.
import { MISSION_NAME, WORDS } from "./explorer-data";
import { REGION_TEXT, UI_TEXT } from "./explorer-i18n";
import type { Lang, RegionKey } from "./explorer-types";

/** 지도 그림(330×170) 위 자리를 퍼센트로 바꿉니다. 지도 크기가 바뀌어도 점이 제자리에 있게 하려고. */
export function mapPercent(x: number, y: number): { left: number; top: number } {
  return { left: (x / 330) * 100, top: (y / 170) * 100 };
}

/** 고른 번호가 목록 길이를 넘지 않게 맞춥니다(권역을 바꿨을 때 대비). */
export function clampIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return Math.min(Math.max(index, 0), length - 1);
}

/** 이전 · 다음 명소로: 끝에서 다음을 누르면 처음으로, 처음에서 이전을 누르면 끝으로 돌아가요 */
export function stepIndex(index: number, delta: number, length: number): number {
  if (length <= 0) return 0;
  return (((index + delta) % length) + length) % length;
}

/** "서쪽 해안 명소 7곳" 같은 목록 제목 */
export function spotListTitle(region: RegionKey, count: number, lang: Lang): string {
  const name = REGION_TEXT[region][lang][1];
  if (lang === "ko") return `${name} 명소 ${count}곳`;
  if (lang === "en") return `${name} · ${count} spots`;
  if (lang === "ja") return `${name}・${count}か所`;
  return `${name}・${count}處`;
}

/** "바당 미션" / "Badang mission" / "バダン ミッション" — 미션 이름은 소리 나는 대로 */
export function missionLabel(mission: string, lang: Lang): string {
  const name = MISSION_NAME[mission]?.[lang] ?? mission;
  return `${name} ${UI_TEXT[lang].missionWord}`;
}

/** 바다 낱말의 읽는 법. 한국어 화면에서는 따로 붙이지 않습니다. */
export function wordReading(word: string, lang: Lang): string {
  if (lang === "ko") return "";
  return WORDS.find((w) => w.word === word)?.reading[lang] ?? "";
}

/** html lang 속성 값. 중국어는 번체라서 zh-Hant. */
/**
 * 크루가 누르면 하는 말: "나는 테왁이야! 혼저 옵서예!"
 * 이름 끝 글자에 받침이 있으면 '이야', 없으면 '야' (숨비야 / 숭숭이야 / 바당이야). 한글이 아니면 '야'.
 */
export function introLine(name: string, greeting: string): string {
  const last = name.charCodeAt(name.length - 1);
  const isHangul = last >= 0xac00 && last <= 0xd7a3;
  const hasFinal = isHangul && (last - 0xac00) % 28 !== 0;
  return `나는 ${name}${hasFinal ? "이야" : "야"}! ${greeting}`;
}

/** 브라우저 음성에 넘길 언어 표시 (영상 자막 읽기 · 바당이 목소리) */
export const SPEECH_LANG: Record<Lang, string> = { ko: "ko-KR", en: "en-US", ja: "ja-JP", zh: "zh-TW" };

export function htmlLang(lang: Lang): string {
  return lang === "zh" ? "zh-Hant" : lang;
}
