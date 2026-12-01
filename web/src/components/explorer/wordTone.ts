// 낱말 카드 색. 카드와 그 아래 해녀 삼춘 이야기 단추가 같은 색을 써서 짝이 보이게 합니다.
import type { SeaWord } from "@/lib/explorer-types";

export const WORD_TONE: Record<SeaWord["tone"], string> = {
  coral: "bg-kid-coral",
  yellow: "bg-kid-yellow",
  mint: "bg-kid-mint",
  lime: "bg-kid-lime",
};

/** 같은 색의 옅은(파스텔) 바탕. 해녀 삼춘 이야기 묶음이 고른 낱말 색을 옅게 따라갑니다. */
export const WORD_TONE_LIGHT: Record<SeaWord["tone"], string> = {
  coral: "bg-kid-coral-light",
  yellow: "bg-kid-yellow-light",
  mint: "bg-kid-mint-light",
  lime: "bg-kid-lime-light",
};
