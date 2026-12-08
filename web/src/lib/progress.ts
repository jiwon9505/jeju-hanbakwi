// 탐험 수첩 — 미션 스탬프 · 명소 배지 · 권역 배지 · 도감 · 크루 성장을 계산하는 순수 함수와 네 언어 글.
// 진행은 먼저 이 기기(localStorage)에만 저장합니다. 로그인 뒤 서버로 옮기는 것은 다음 단계예요.
// 화면 없이 테스트하려고 계산은 모두 여기 두고, 저장소가 막혀도 던지지 않습니다.
import type { CrewId, Lang, RegionKey } from "./explorer-types";

/**
 * 미션 하나에 찍힌 스탬프. 서버가 꺼져도 수첩을 그릴 수 있게 명소 이름 · 권역을 함께 적어 둬요.
 * photo: 관찰 사진을 붙인 시각(ms). 사진 자체는 IndexedDB 에만 두고 여기에는 표시만 남겨요(lib/photo-log.ts).
 */
export type Stamp = { spot: string; region: RegionKey; name: string; photo?: number };

export type Progress = {
  /** 미션 id → 스탬프 */
  stamps: Record<string, Stamp>;
  /** 🔊 로 들어 본 바다 낱말(한국어) */
  words: string[];
  /** 금어기 퀴즈에서 만난 바다 친구 id → 한국어 이름 */
  friends: Record<string, string>;
};

export const EMPTY_PROGRESS: Progress = { stamps: {}, words: [], friends: {} };

const KEY = "kkoma-progress";
const REGIONS: RegionKey[] = ["east", "west", "south", "north"];

/** 명소 배지를 받는 데 필요한 스탬프 수 */
export const BADGE_STAMPS = 2;

/** 권역마다 담당 크루 — 크루 카드의 역할(동 · 서 · 남 · 북 해안)과 같아요 */
export const REGION_CREW: Record<RegionKey, CrewId> = { east: "tewagi", west: "gujaengi", south: "sumbi", north: "sungsungi" };

type Store = Pick<Storage, "getItem" | "setItem">;

function isRegion(v: unknown): v is RegionKey {
  return REGIONS.includes(v as RegionKey);
}

/** 저장된 진행. 없거나 깨졌거나 저장소가 막혀 있으면 빈 수첩 (깨진 칸만 버리고 나머지는 살려요) */
export function readProgress(store: Store | null): Progress {
  try {
    const raw = store?.getItem(KEY);
    if (!raw) return EMPTY_PROGRESS;
    const p = JSON.parse(raw) as Partial<Progress>;
    const stamps: Record<string, Stamp> = {};
    for (const [id, s] of Object.entries(p.stamps ?? {})) {
      if (s && typeof s.spot === "string" && typeof s.name === "string" && isRegion(s.region)) {
        stamps[id] = { spot: s.spot, region: s.region, name: s.name };
        if (typeof s.photo === "number" && Number.isFinite(s.photo)) stamps[id].photo = s.photo;
      }
    }
    const words = Array.isArray(p.words) ? p.words.filter((w): w is string => typeof w === "string") : [];
    const friends: Record<string, string> = {};
    for (const [id, name] of Object.entries(p.friends ?? {})) if (typeof name === "string") friends[id] = name;
    return { stamps, words, friends };
  } catch {
    return EMPTY_PROGRESS;
  }
}

export function saveProgress(store: Store | null, p: Progress): void {
  try {
    store?.setItem(KEY, JSON.stringify(p));
  } catch {
    // 저장이 막혀도 이번 방문 동안은 화면에 남아 있어요
  }
}

/** 미션 완료 → 스탬프. 이미 찍었으면 그대로(같은 객체) */
export function stampMission(p: Progress, missionId: string, stamp: Stamp): Progress {
  if (p.stamps[missionId]) return p;
  return { ...p, stamps: { ...p.stamps, [missionId]: stamp } };
}

export function seeWord(p: Progress, word: string): Progress {
  return p.words.includes(word) ? p : { ...p, words: [...p.words, word] };
}

export function seeFriend(p: Progress, id: string, name: string): Progress {
  return p.friends[id] ? p : { ...p, friends: { ...p.friends, [id]: name } };
}

export type PlaceBadge = { spot: string; region: RegionKey; name: string; stamps: number };

/** 명소별 스탬프 수(찍은 명소만, 권역 순서 → 이름 순) */
export function spotProgress(p: Progress): PlaceBadge[] {
  const by = new Map<string, PlaceBadge>();
  for (const s of Object.values(p.stamps)) {
    const cur = by.get(s.spot);
    by.set(s.spot, cur ? { ...cur, stamps: cur.stamps + 1 } : { ...s, stamps: 1 });
  }
  return [...by.values()].sort((a, b) => REGIONS.indexOf(a.region) - REGIONS.indexOf(b.region) || a.name.localeCompare(b.name, "ko"));
}

/** 스탬프를 2개 이상 모은 명소 = 명소 배지 */
export function placeBadges(p: Progress): PlaceBadge[] {
  return spotProgress(p).filter((s) => s.stamps >= BADGE_STAMPS);
}

/** 권역별 명소 배지 수 */
export function badgesByRegion(p: Progress): Record<RegionKey, number> {
  const count: Record<RegionKey, number> = { east: 0, west: 0, south: 0, north: 0 };
  for (const b of placeBadges(p)) count[b.region] += 1;
  return count;
}

/** 권역 배지: 그 권역에서 명소 배지를 하나라도 받으면 */
export function regionBadges(p: Progress): RegionKey[] {
  const count = badgesByRegion(p);
  return REGIONS.filter((r) => count[r] > 0);
}

export type CrewLevel = "sprout" | "explorer" | "captain";
export const CREW_LEVELS: CrewLevel[] = ["sprout", "explorer", "captain"];

/** 크루 단계: 그 권역 명소 배지 0개 새싹 → 1개 탐험가 → 2개 이상 대장 */
export function crewLevel(badges: number): CrewLevel {
  return badges >= 2 ? "captain" : badges === 1 ? "explorer" : "sprout";
}

/**
 * 단계마다 열리는 크루 한마디 수. 지금 저장소에는 크루마다 녹음한 인사가 하나뿐이라
 * 탐험가가 되면 그 인사가 열리고, 대장은 새 말 없이 단계 이름만 보여 줘요(새 제주어를 지어내지 않으려고).
 */
export function unlockedLines(level: CrewLevel, available: number): number {
  return Math.min(CREW_LEVELS.indexOf(level), available);
}

/** 그 권역 크루가 탐험가가 되려면 남은 미션 수: 한 명소에서 BADGE_STAMPS 개를 채우는 데 가장 가까운 명소 기준 */
export function missionsToExplorer(p: Progress, region: RegionKey): number {
  const best = Math.max(0, ...spotProgress(p).filter((s) => s.region === region).map((s) => s.stamps));
  return Math.max(0, BADGE_STAMPS - best);
}

/** 다음 이야기: 스탬프가 하나도 없는 권역 중 첫 번째(동 → 서 → 남 → 북). 다 가 봤으면 null */
export function nextRegion(p: Progress): RegionKey | null {
  const visited = new Set(Object.values(p.stamps).map((s) => s.region));
  return REGIONS.find((r) => !visited.has(r)) ?? null;
}

/** 수첩이 비었는지(빈 화면 문구용) */
export function isEmptyProgress(p: Progress): boolean {
  return Object.keys(p.stamps).length === 0 && p.words.length === 0 && Object.keys(p.friends).length === 0;
}

/** 크루가 대장이 되면(권역 명소 배지 2개 = 미션을 마친 뒤) 열리는 새 한마디. 글로만 — 새 녹음 · 새 제주어는 지어내지 않아요. */
export const CREW_DONE_LINE: Record<CrewId, Record<Lang, string>> = {
  tewagi: {
    ko: "미션 성공! 동쪽 바다는 이제 우리가 지킨다!",
    en: "Mission complete! Together we look after the east sea!",
    ja: "ミッション成功! 東の海はみんなで守るよ!",
    zh: "任務成功！東邊的海由我們一起守護！",
  },
  gujaengi: {
    ko: "암호 해독 끝! 서쪽 바다의 비밀을 다 풀었어!",
    en: "Code cracked! I solved every secret of the west sea!",
    ja: "暗号解読かんりょう! 西の海のひみつをぜんぶ解いたよ!",
    zh: "密碼破解完成！西邊的海的祕密全解開了！",
  },
  sumbi: {
    ko: "신호 확인! 남쪽 바다에서도 안전하게 탐험하자!",
    en: "Signal checked! Let's explore the south sea safely!",
    ja: "合図かくにん! 南の海も安全に探検しよう!",
    zh: "信號確認！南邊的海也要安全探險！",
  },
  sungsungi: {
    ko: "지도에 표시 완료! 북쪽 길은 이제 내가 다 알아!",
    en: "Marked on the map! I know the north way now!",
    ja: "地図にしるしをつけたよ! 北の道はもうばっちり!",
    zh: "地圖標記完成！北邊的路我都熟了！",
  },
};

type NotebookText = {
  title: string;
  open: string;
  close: string;
  stampsTitle: string;
  stampCount: (n: number) => string;
  noStamps: string;
  placeTitle: string;
  placeNote: string;
  regionTitle: string;
  bookTitle: string;
  wordsTitle: string;
  wordsHint: string;
  friendsTitle: string;
  friendsHint: string;
  friendsError: string;
  locked: string;
  badgeLocked: string;
  crewTitle: string;
  level: Record<CrewLevel, string>;
  levelHint: string;
  lineLocked: string;
  noNewLine: string;
  missionsLeft: (n: number) => string;
  next: (crew: string, region: string) => string;
  allVisited: string;
  done: string;
  doneAlready: string;
  reset: string;
  resetAsk: string;
  resetYes: string;
  resetNo: string;
  deviceNote: string;
};

export const NOTEBOOK_TEXT: Record<Lang, NotebookText> = {
  ko: {
    title: "탐험 수첩",
    open: "탐험 수첩 열기",
    close: "닫기",
    stampsTitle: "미션 스탬프",
    stampCount: (n) => `스탬프 ${n}개`,
    noStamps: "아직 스탬프가 없어요. 해안 지도에서 명소를 골라 미션을 해 보세요!",
    placeTitle: "명소 배지",
    placeNote: `한 명소에서 미션 ${BADGE_STAMPS}개를 하면 배지를 받아요.`,
    regionTitle: "권역 배지",
    bookTitle: "도감",
    wordsTitle: "바다 낱말",
    wordsHint: "낱말 카드의 🔊 를 누르면 채워져요.",
    friendsTitle: "바다 친구",
    friendsHint: "금어기 퀴즈에 답하면 채워져요.",
    friendsError: "바다 친구 목록을 불러오지 못했어요. 만난 친구만 보여 줄게요.",
    locked: "아직 못 만났어요",
    badgeLocked: "아직 없어요",
    crewTitle: "크루 성장",
    level: { sprout: "새싹", explorer: "탐험가", captain: "대장" },
    levelHint: "그 권역 명소 배지를 모으면 단계가 올라가요.",
    lineLocked: "탐험 미션 2개를 마쳐 탐험가가 되면 한마디가 열려요",
    noNewLine: "새 한마디는 준비 중이에요",
    missionsLeft: (n) => `미션 ${n}개만 더 하면 탐험가!`,
    next: (crew, region) => `${crew}가 ${region} 바다에서 기다려!`,
    allVisited: "네 권역을 모두 가 봤어요! 멋진 탐험대원이에요.",
    done: "완료",
    doneAlready: "스탬프 쾅!",
    reset: "수첩 처음부터",
    resetAsk: "스탬프 · 배지 · 도감 · 관찰 사진을 모두 지울까요? 되돌릴 수 없어요.",
    resetYes: "네, 지울게요",
    resetNo: "아니요",
    deviceNote: "이 기기에만 저장해요.",
  },
  en: {
    title: "Explorer notebook",
    open: "Open explorer notebook",
    close: "Close",
    stampsTitle: "Mission stamps",
    stampCount: (n) => `${n} stamp${n === 1 ? "" : "s"}`,
    noStamps: "No stamps yet. Pick a spot on the coast map and try a mission!",
    placeTitle: "Spot badges",
    placeNote: `Finish ${BADGE_STAMPS} missions at one spot to earn its badge.`,
    regionTitle: "Region badges",
    bookTitle: "Collection",
    wordsTitle: "Sea words",
    wordsHint: "Tap 🔊 on a word card to fill this in.",
    friendsTitle: "Sea friends",
    friendsHint: "Answer the closed-season quiz to fill this in.",
    friendsError: "Couldn't load the sea friends list. Showing the ones you've met.",
    locked: "Not met yet",
    badgeLocked: "Not yet",
    crewTitle: "Crew growth",
    level: { sprout: "Sprout", explorer: "Explorer", captain: "Captain" },
    levelHint: "Collect spot badges in a region to level up its crew.",
    lineLocked: "Finish 2 missions at one spot to become Explorer and unlock a line",
    noNewLine: "New line coming soon",
    missionsLeft: (n) => `${n} more mission(s) to become Explorer!`,
    next: (crew, region) => `${crew} is waiting by the ${region.toLowerCase()} sea!`,
    allVisited: "You've been to all four regions! Great explorer.",
    done: "Done",
    doneAlready: "Stamped!",
    reset: "Start notebook over",
    resetAsk: "Erase all stamps, badges, collection pages and observation photos? This can't be undone.",
    resetYes: "Yes, erase",
    resetNo: "No",
    deviceNote: "Saved on this device only.",
  },
  ja: {
    title: "探検手帳",
    open: "探検手帳をひらく",
    close: "とじる",
    stampsTitle: "ミッションスタンプ",
    stampCount: (n) => `スタンプ${n}個`,
    noStamps: "まだスタンプがありません。海岸マップで名所を選んでミッションをやってみよう！",
    placeTitle: "名所バッジ",
    placeNote: `ひとつの名所でミッションを${BADGE_STAMPS}個するとバッジがもらえます。`,
    regionTitle: "エリアバッジ",
    bookTitle: "図鑑",
    wordsTitle: "海のことば",
    wordsHint: "ことばカードの🔊をおすと埋まります。",
    friendsTitle: "海のなかま",
    friendsHint: "禁漁期クイズに答えると埋まります。",
    friendsError: "海のなかまの一覧を読みこめませんでした。会ったなかまだけ見せます。",
    locked: "まだ会っていない",
    badgeLocked: "まだない",
    crewTitle: "クルーの成長",
    level: { sprout: "新芽", explorer: "探検家", captain: "隊長" },
    levelHint: "そのエリアの名所バッジを集めるとレベルが上がります。",
    lineLocked: "ミッション2つで探検家になると、ひとことがひらきます",
    noNewLine: "新しいひとことは準備中です",
    missionsLeft: (n) => `あと${n}ミッションで探検家！`,
    next: (crew, region) => `${crew}が${region}の海で待ってるよ！`,
    allVisited: "4つのエリアを全部まわったね！すごい探検隊員！",
    done: "できた",
    doneAlready: "スタンプ ポン！",
    reset: "手帳をはじめから",
    resetAsk: "スタンプ・バッジ・図鑑・観察写真を全部消しますか？もとに戻せません。",
    resetYes: "はい、消します",
    resetNo: "いいえ",
    deviceNote: "この端末だけに保存します。",
  },
  zh: {
    title: "探險手冊",
    open: "打開探險手冊",
    close: "關閉",
    stampsTitle: "任務印章",
    stampCount: (n) => `印章 ${n} 個`,
    noStamps: "還沒有印章。在海岸地圖選一個景點，試試任務吧！",
    placeTitle: "景點徽章",
    placeNote: `在同一個景點完成 ${BADGE_STAMPS} 個任務就能得到徽章。`,
    regionTitle: "區域徽章",
    bookTitle: "圖鑑",
    wordsTitle: "海洋詞語",
    wordsHint: "按下詞語卡的🔊就會填上。",
    friendsTitle: "海洋朋友",
    friendsHint: "回答禁捕期問答就會填上。",
    friendsError: "無法讀取海洋朋友名單，只顯示已遇見的朋友。",
    locked: "還沒遇見",
    badgeLocked: "還沒有",
    crewTitle: "隊員成長",
    level: { sprout: "新芽", explorer: "探險家", captain: "隊長" },
    levelHint: "收集該區域的景點徽章，隊員就會升級。",
    lineLocked: "完成2個任務成為探險家，就會解鎖一句話",
    noNewLine: "新的一句話準備中",
    missionsLeft: (n) => `再完成${n}個任務就是探險家！`,
    next: (crew, region) => `${crew}在${region}邊的海等你！`,
    allVisited: "四個區域都去過了！真是厲害的探險隊員。",
    done: "完成",
    doneAlready: "蓋章！",
    reset: "手冊重新開始",
    resetAsk: "要刪除所有印章、徽章、圖鑑和觀察照片嗎？無法復原。",
    resetYes: "是，刪除",
    resetNo: "否",
    deviceNote: "只儲存在這台裝置。",
  },
};
