// 탐험 미션: 서버(/missions) 응답 모양과, 명소 카드에 보여 줄 미션을 고르는 순수 함수 · 네 언어 글.
// 바다 신호등이 빨강이거나 정보 없음이면 물가 미션(near_water)을 숨기고 멀리서 하는 미션만 남깁니다.
// 미션 글(prompt · hint · answer)은 명소 소개 글처럼 한국어로만 옵니다.
import type { AgeKey } from "./age";
import type { CoastSpot } from "./coast-spots";
import type { Lang } from "./explorer-types";
import type { SeaLevel } from "./sea-signal";

export type MissionType = "observe" | "find" | "quiz" | "photo";

export type Mission = {
  id: string;
  spot_id: string;
  age: AgeKey;
  type: MissionType;
  prompt: string;
  hint: string | null;
  answer: string | null;
  near_water: boolean;
};

/** 신호등이 이 색이면 물가 미션을 숨겨요. 정보 없음도 안전하다고 넘겨짚지 않습니다 */
export function hidesWaterMissions(level: SeaLevel): boolean {
  return level === "red" || level === "unknown";
}

/** 화면 자료(한국어 이름)로 서버 명소 id 찾기. 서버가 꺼져 목록이 비면 null */
export function spotIdFor(nameKo: string, list: CoastSpot[]): string | null {
  return list.find((s) => s.name === nameKo)?.id ?? null;
}

/** 한 명소의 미션을 고릅니다 → { shown: 보여 줄 것, hidden: 숨긴 물가 미션 수 } */
export function missionsForSpot(all: Mission[], spotId: string | null, level: SeaLevel): { shown: Mission[]; hidden: number } {
  const mine = spotId ? all.filter((m) => m.spot_id === spotId) : [];
  const shown = hidesWaterMissions(level) ? mine.filter((m) => !m.near_water) : mine;
  return { shown, hidden: mine.length - shown.length };
}

type MissionText = {
  title: string;
  type: Record<MissionType, string>;
  water: string;
  hint: string;
  showAnswer: string;
  answer: string;
  hiddenRed: (n: number) => string;
  hiddenUnknown: (n: number) => string;
  pickAge: string;
  loading: string;
  empty: string;
  error: string;
  retry: string;
  koOnly: string;
};

export const MISSION_TEXT: Record<Lang, MissionText> = {
  ko: {
    title: "탐험 미션",
    type: { observe: "관찰", find: "찾기", quiz: "퀴즈", photo: "사진" },
    water: "물가",
    hint: "힌트",
    showAnswer: "정답 보기",
    answer: "정답",
    hiddenRed: (n) => `오늘은 바다 신호등이 빨강이라 물가 미션 ${n}개를 숨겼어요. 멀리서 보는 미션만 해요.`,
    hiddenUnknown: (n) => `바다 정보를 못 불러와서 물가 미션 ${n}개를 숨겼어요. 멀리서 보는 미션만 해요.`,
    pickAge: "나이대를 고르면 나이에 맞는 미션이 나와요.",
    loading: "미션을 불러오는 중…",
    empty: "이 명소에는 아직 미션이 없어요.",
    error: "미션을 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.",
    retry: "다시 불러오기",
    koOnly: "미션 글은 한국어로만 있어요",
  },
  en: {
    title: "Explore missions",
    type: { observe: "Look", find: "Find", quiz: "Quiz", photo: "Photo" },
    water: "Water's edge",
    hint: "Hint",
    showAnswer: "Show answer",
    answer: "Answer",
    hiddenRed: (n) => `The sea signal is red today, so we hid ${n} water's-edge mission(s). Only watch-from-afar missions today.`,
    hiddenUnknown: (n) => `We couldn't load sea data, so we hid ${n} water's-edge mission(s). Only watch-from-afar missions for now.`,
    pickAge: "Pick an age group to see missions for your explorer.",
    loading: "Loading missions…",
    empty: "No missions for this spot yet.",
    error: "Couldn't load missions. Please try again later.",
    retry: "Try again",
    koOnly: "Mission text is in Korean only",
  },
  ja: {
    title: "探検ミッション",
    type: { observe: "観察", find: "さがす", quiz: "クイズ", photo: "写真" },
    water: "水辺",
    hint: "ヒント",
    showAnswer: "答えを見る",
    answer: "答え",
    hiddenRed: (n) => `きょうは海の信号が赤なので、水辺のミッション${n}個をかくしました。遠くから見るミッションだけにしよう。`,
    hiddenUnknown: (n) => `海の情報を読みこめなかったので、水辺のミッション${n}個をかくしました。遠くから見るミッションだけにしよう。`,
    pickAge: "年齢を選ぶと、年齢にあったミッションが出ます。",
    loading: "ミッションを読みこみ中…",
    empty: "この名所にはまだミッションがありません。",
    error: "ミッションを読みこめませんでした。しばらくしてからもう一度開いてね。",
    retry: "もう一度読みこむ",
    koOnly: "ミッションの文は韓国語のみです",
  },
  zh: {
    title: "探險任務",
    type: { observe: "觀察", find: "尋找", quiz: "問答", photo: "拍照" },
    water: "水邊",
    hint: "提示",
    showAnswer: "看答案",
    answer: "答案",
    hiddenRed: (n) => `今天海邊信號燈是紅色，已隱藏 ${n} 個水邊任務。只做遠遠觀看的任務吧。`,
    hiddenUnknown: (n) => `無法讀取海況，已隱藏 ${n} 個水邊任務。只做遠遠觀看的任務吧。`,
    pickAge: "選擇年齡層，就會出現適合的任務。",
    loading: "正在讀取任務…",
    empty: "這個景點還沒有任務。",
    error: "無法讀取任務，請稍後再試。",
    retry: "重新讀取",
    koOnly: "任務內容只有韓文",
  },
};

/** 숨긴 까닭 한 줄. 숨긴 것이 없으면 null */
export function hiddenNote(hidden: number, level: SeaLevel, lang: Lang): string | null {
  if (hidden === 0) return null;
  return level === "red" ? MISSION_TEXT[lang].hiddenRed(hidden) : MISSION_TEXT[lang].hiddenUnknown(hidden);
}
