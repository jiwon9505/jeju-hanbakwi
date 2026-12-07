// 휴대폰(768px 미만) 아래 탭 다섯 개 — 앱 하단 탭과 같은 순서 · 그림 · 이름(홈 · 해안 지도 · 바다 낱말 · 바닷속 친구 · 약속 · 안내).
// 웹은 한 페이지라 탭을 누르면 그 구역으로 내려가고, 지금 보고 있는 구역의 탭에 불을 켭니다.
import { HOME_TAB } from "./brand";
import type { UiText } from "./explorer-i18n";
import type { Lang } from "./explorer-types";

export type TabId = "home" | "coast" | "words" | "sealife" | "manners";

export const BOTTOM_TABS: { id: TabId; href: string; icon: "home" | "map" | "words" | "sea" | "promise" }[] = [
  { id: "home", href: "#", icon: "home" },
  { id: "coast", href: "#coast", icon: "map" },
  { id: "words", href: "#words", icon: "words" },
  { id: "sealife", href: "#sealife", icon: "sea" },
  { id: "manners", href: "#manners", icon: "promise" },
];

/** 탭 이름. 홈만 brand.ts, 나머지는 머리말 메뉴와 같은 글 */
export function tabLabel(id: TabId, t: UiText, lang: Lang): string {
  switch (id) {
    case "home":
      return HOME_TAB[lang];
    case "coast":
      return t.navCoast;
    case "words":
      return t.navWords;
    case "sealife":
      return t.navSea;
    case "manners":
      return t.navManners;
  }
}

/**
 * 어느 구역이 어느 탭인지. 쓰레기 줍기 게임(#game)과 마무리(#bye)는 앱처럼 '약속 · 안내' 탭에 묶어요.
 */
export const SECTION_TAB: [string, TabId][] = [
  ["coast", "coast"],
  ["words", "words"],
  ["sealife", "sealife"],
  ["game", "manners"],
  ["manners", "manners"],
  ["bye", "manners"],
];

/**
 * 지금 탭: 화면 위쪽 기준선(y)을 이미 지난 구역 가운데 가장 아래 것. 아무 구역도 안 지났으면 홈.
 * tops 는 각 구역 윗변의 페이지 안 위치(px)이고, 없는 구역(null)은 건너뜁니다.
 */
export function activeTab(tops: { tab: TabId; top: number | null }[], y: number): TabId {
  let best: { tab: TabId; top: number } | null = null;
  for (const s of tops) {
    if (s.top == null || s.top > y) continue;
    if (!best || s.top >= best.top) best = { tab: s.tab, top: s.top };
  }
  return best?.tab ?? "home";
}
