// 꼬마 탐험대 첫 화면에서 쓰는 자료의 모양.

export type Lang = "ko" | "en" | "ja" | "zh";
export type Localized = Record<Lang, string>;

export type RegionKey = "north" | "east" | "south" | "west";
export type SpotKind = "beach" | "sight" | "port" | "island";

/** 해안 명소. x, y 는 330×170 크기 지도 그림 위의 자리입니다. */
export interface Spot {
  name: string;
  kind: SpotKind;
  area: string;
  x: number;
  y: number;
  overview: string;
  /** 이곳에서 떠올려 볼 바다 낱말 */
  word?: string;
  /** 포스터의 암호 미션 이름 (예: 바당) */
  mission?: string;
}

export interface SeaWord {
  word: string;
  roman: string;
  say: string;
  place: string;
  tone: "coral" | "yellow" | "mint" | "lime";
  meaning: Localized;
  story: string;
}

export type CrewId = "tewagi" | "gujaengi" | "sungsungi" | "sumbi";
