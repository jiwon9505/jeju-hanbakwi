// 나이대 고르기 — 기기(localStorage)에 기억하는 순수 함수와 네 언어 글.
// 미션(/missions?age=)과 바당이 플래너(companions)가 같은 나이대를 씁니다.
import type { Companion } from "./kid-trip";
import type { Lang } from "./explorer-types";

export type AgeKey = "preschool" | "lower" | "upper";
export const AGE_KEYS: AgeKey[] = ["preschool", "lower", "upper"];
const KEY = "kkoma-age";

type Store = Pick<Storage, "getItem" | "setItem">;

/** 저장된 나이대. 없거나 깨졌거나 저장소가 막혀 있으면 null (→ 처음 한 번 묻기) */
export function readAge(store: Store | null): AgeKey | null {
  try {
    const v = store?.getItem(KEY);
    return AGE_KEYS.includes(v as AgeKey) ? (v as AgeKey) : null;
  } catch {
    return null;
  }
}

export function saveAge(store: Store | null, age: AgeKey): void {
  try {
    store?.setItem(KEY, age);
  } catch {
    // 저장이 막혀도 이번 방문 동안은 고른 나이대로 보여 줘요
  }
}

/** 플래너 칩: 머리말 나이대 세 개 + 중고등학생(미션은 12세까지라 이 값은 기기에 저장하지 않아요) */
export type PlannerAge = AgeKey | "teen";
export const PLANNER_AGES: PlannerAge[] = [...AGE_KEYS, "teen"];

/** 플래너의 companions 값으로. 서버에는 초등을 나누는 값이 없어 저학년 · 고학년 모두 elementary */
export function ageToCompanion(age: PlannerAge | null): Companion | null {
  if (!age) return null;
  if (age === "teen") return "teen";
  return age === "preschool" ? "preschool" : "elementary";
}

type AgeText = {
  label: Record<AgeKey, string>;
  range: Record<AgeKey, string>;
  button: string; // 머리말 단추의 보이지 않는 이름
  dialogTitle: string;
  dialogLead: string;
  later: string;
  note: string;
};

export const AGE_TEXT: Record<Lang, AgeText> = {
  ko: {
    label: { preschool: "유아", lower: "초등 저학년", upper: "초등 고학년" },
    range: { preschool: "4~6세", lower: "7~9세", upper: "10~12세" },
    button: "나이대 바꾸기",
    dialogTitle: "탐험대원은 몇 살이에요?",
    dialogLead: "나이에 맞는 탐험 미션을 골라 줄게요.",
    later: "나중에 고를게요",
    note: "이 기기에만 저장해요. 머리말에서 언제든 바꿀 수 있어요.",
  },
  en: {
    label: { preschool: "Preschool", lower: "Lower elementary", upper: "Upper elementary" },
    range: { preschool: "ages 4–6", lower: "ages 7–9", upper: "ages 10–12" },
    button: "Change age group",
    dialogTitle: "How old is our explorer?",
    dialogLead: "We'll pick explore missions that fit their age.",
    later: "Maybe later",
    note: "Saved on this device only. Change it anytime from the top bar.",
  },
  ja: {
    label: { preschool: "幼児", lower: "小学校低学年", upper: "小学校高学年" },
    range: { preschool: "4〜6歳", lower: "7〜9歳", upper: "10〜12歳" },
    button: "年齢を変える",
    dialogTitle: "探検隊員は何歳？",
    dialogLead: "年齢にあった探検ミッションを選ぶよ。",
    later: "あとで選ぶ",
    note: "この端末だけに保存します。上のメニューからいつでも変えられます。",
  },
  zh: {
    label: { preschool: "幼兒", lower: "國小低年級", upper: "國小高年級" },
    range: { preschool: "4–6歲", lower: "7–9歲", upper: "10–12歲" },
    button: "更改年齡層",
    dialogTitle: "探險隊員幾歲呢？",
    dialogLead: "幫你挑選適合年齡的探險任務。",
    later: "之後再選",
    note: "只儲存在這台裝置。可隨時從上方選單更改。",
  },
};
