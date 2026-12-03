// 마무리 Tip — 메뉴를 고르면 그 메뉴로 아이와 가기 좋은 식당을 보여 줘요. 화면 없이 테스트하려고 계산만 따로 뺐어요.
import type { FoodKind, KidFoodPlace } from "./explorer-data";
import type { Lang } from "./explorer-types";

/** 네이버 지도 검색 바로가기. 가게마다 바뀌는 고유번호 대신 검색어를 써서, 주소가 바뀌어도 링크가 죽지 않아요 */
export function naverMapUrl(query: string): string {
  return `https://map.naver.com/p/search/${encodeURIComponent(query)}`;
}

/**
 * 구글 지도 검색 바로가기(공식 Maps URL 방식). 외국인 여행자는 네이버를 잘 몰라 기본 링크는 구글 지도로 해요.
 * 한국에서는 네이버 지도가 더 정확해서, 화면에 '네이버 지도 앱을 깔면 더 정확해요' 안내를 함께 적어요.
 */
export function googleMapUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/** 고른 메뉴를 파는 식당만 */
export function placesFor(dish: string, places: KidFoodPlace[]): KidFoodPlace[] {
  return places.filter((p) => p.dish === dish);
}

/** 고른 갈래(죽 · 구이 · 국·탕 · 면)의 음식만, 원래 순서대로 */
export function foodsOfKind<T extends { kind: FoodKind }>(kind: FoodKind, foods: T[]): T[] {
  return foods.filter((f) => f.kind === kind);
}

/** 노포 표시: 문을 연 해가 있으면 "1954년부터", 없으면(0) 노포만 */
export function oldShopLabel(since: number, lang: Lang): string {
  const old = { ko: "노포", en: "Old local favorite", ja: "老舗", zh: "老店" }[lang];
  if (since <= 0) return old;
  const year = { ko: `${since}년부터`, en: `since ${since}`, ja: `${since}年から`, zh: `${since}年創立` }[lang];
  return `${old} · ${year}`;
}
