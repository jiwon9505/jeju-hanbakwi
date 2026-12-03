// 꼬마 탐험대 첫 화면에서 쓰는 자료의 모양.

export type Lang = "ko" | "en" | "ja" | "zh";
export type Localized = Record<Lang, string>;

export type RegionKey = "north" | "east" | "south" | "west";
export type SpotKind = "beach" | "sight" | "port" | "island";

/**
 * 해안 명소. 이름·지역은 번역하지 않고 그 언어로 '소리 나는 대로' 적습니다
 * (영어·중국어는 로마자, 일본어는 가타카나). 소개글은 번역합니다.
 * x, y 는 330×170 크기 지도 그림 위의 자리입니다.
 */
export interface Spot {
  name: Localized;
  kind: SpotKind;
  area: Localized;
  x: number;
  y: number;
  overview: Localized;
  /** 이곳에서 떠올려 볼 바다 낱말(한국어, WORDS 의 word) */
  word?: string;
  /** 포스터의 암호 미션 이름(한국어, MISSION_NAME 의 키) */
  mission?: string;
}

export interface SeaWord {
  /** 제주어 낱말 — 화면에는 늘 한국어로 크게 보여 줍니다 */
  word: string;
  /** 읽는 법: 영어·중국어는 로마자, 일본어는 가타카나 */
  reading: Localized;
  place: Localized;
  tone: "coral" | "yellow" | "mint" | "lime";
  meaning: Localized;
  story: Localized;
  /** 참고자료(트윈쉽스 R1) 3.6 이야기 한 꼭지와 잇는 한 줄 + 출처 */
  ref: { text: Localized; source: Localized; href: string };
  /** 이 낱말을 해녀 삼춘이 몸으로 보여 주는 짧은 그림 영상 */
  video: StoryId;
}

/** 해녀 삼춘 그림 영상 네 편 */
export type StoryId = "bulteok" | "tewak" | "gujaengi" | "muljil";

export type CrewId = "tewagi" | "gujaengi" | "sungsungi" | "sumbi";
