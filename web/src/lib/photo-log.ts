// 관찰 사진 기록 — 사진 미션에서 찍은 사진을 탐험 수첩 스탬프에 붙이는 순수 함수와 네 언어 글.
// 사진은 서버로 절대 보내지 않습니다. 사진 자체는 IndexedDB(lib/photo-store.ts)에, 수첩(progress)에는
// "이 스탬프에 사진이 있다"는 시각만 남겨요. 그래서 개인정보 동의 항목도 늘지 않습니다.
import type { Lang } from "./explorer-types";
import type { Progress, Stamp } from "./progress";

/** 저장 전에 긴 변을 이만큼으로 줄여요 — 기기 저장 공간을 아끼려고 */
export const PHOTO_MAX_SIDE = 1024;

/** 긴 변이 max 를 넘으면 비율을 지켜 줄인 크기. 작은 사진은 그대로(키우지 않아요) */
export function fitSize(width: number, height: number, max = PHOTO_MAX_SIDE): { width: number; height: number } {
  if (!(width > 0) || !(height > 0)) return { width: 0, height: 0 };
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/** 사진을 스탬프에 붙여요. 아직 스탬프가 없으면 사진을 찍은 것으로 미션 완료(스탬프)도 함께 */
export function attachPhoto(p: Progress, missionId: string, stamp: Stamp, savedAt: number): Progress {
  const cur = p.stamps[missionId] ?? { spot: stamp.spot, region: stamp.region, name: stamp.name };
  return { ...p, stamps: { ...p.stamps, [missionId]: { ...cur, photo: savedAt } } };
}

/** 사진 표시만 떼요. 스탬프는 그대로 남습니다(미션은 이미 했으니까). 사진이 없으면 같은 객체 */
export function detachPhoto(p: Progress, missionId: string): Progress {
  const cur = p.stamps[missionId];
  if (!cur || cur.photo === undefined) return p;
  const rest: Stamp = { spot: cur.spot, region: cur.region, name: cur.name };
  return { ...p, stamps: { ...p.stamps, [missionId]: rest } };
}

/** 모든 사진 표시를 떼요(스탬프는 남김). 사진이 하나도 없으면 같은 객체 */
export function detachAllPhotos(p: Progress): Progress {
  const ids = Object.keys(p.stamps).filter((id) => p.stamps[id].photo !== undefined);
  return ids.reduce(detachPhoto, p);
}

export type PhotoEntry = { missionId: string; spot: string; name: string; savedAt: number };

/** 사진이 붙은 스탬프 목록, 최근 것부터 */
export function photoEntries(p: Progress): PhotoEntry[] {
  return Object.entries(p.stamps)
    .filter(([, s]) => s.photo !== undefined)
    .map(([missionId, s]) => ({ missionId, spot: s.spot, name: s.name, savedAt: s.photo as number }))
    .sort((a, b) => b.savedAt - a.savedAt || a.missionId.localeCompare(b.missionId));
}

/**
 * 수첩 표시와 기기에 실제로 남은 사진을 맞춰 봅니다.
 * missing: 수첩엔 사진이 있다는데 저장소엔 없음(브라우저 데이터를 지웠을 때) → 표시를 떼요.
 * orphans: 저장소엔 있는데 수첩엔 없음(수첩 저장이 막혔을 때) → 사진을 지워 공간을 돌려줘요.
 */
export function reconcilePhotos(p: Progress, storedIds: string[]): { missing: string[]; orphans: string[] } {
  const stored = new Set(storedIds);
  const marked = new Set(photoEntries(p).map((e) => e.missionId));
  return {
    missing: [...marked].filter((id) => !stored.has(id)).sort(),
    orphans: [...stored].filter((id) => !marked.has(id)).sort(),
  };
}

type PhotoText = {
  title: string;
  take: string;
  retake: string;
  noFace: string;
  deviceOnly: string;
  saving: string;
  saved: string;
  saveError: string;
  notImage: string;
  loadError: string;
  missing: string;
  empty: string;
  count: (n: number) => string;
  remove: string;
  removeAsk: string;
  removeAll: string;
  removeAllAsk: (n: number) => string;
  yes: string;
  no: string;
  removeError: string;
  alt: (name: string) => string;
};

export const PHOTO_TEXT: Record<Lang, PhotoText> = {
  ko: {
    title: "관찰 사진",
    take: "사진 찍기 / 고르기",
    retake: "다시 찍기",
    noFace: "얼굴이 나오지 않게 찍어요",
    deviceOnly: "사진은 이 기기에만 저장돼요 (서버로 보내지 않아요)",
    saving: "사진을 저장하는 중…",
    saved: "수첩에 사진을 붙였어요!",
    saveError: "사진을 저장하지 못했어요. 이 브라우저는 저장이 막혀 있을 수 있어요. 미션 완료는 그대로 할 수 있어요.",
    notImage: "사진 파일만 고를 수 있어요.",
    loadError: "사진을 불러오지 못했어요.",
    missing: "사진이 이 기기에서 지워졌어요.",
    empty: "아직 사진이 없어요. 명소 카드의 사진 미션에서 찍어 보세요!",
    count: (n) => `사진 ${n}장`,
    remove: "사진 지우기",
    removeAsk: "이 사진을 지울까요? 스탬프는 남아요.",
    removeAll: "사진 모두 지우기",
    removeAllAsk: (n) => `사진 ${n}장을 모두 지울까요? 되돌릴 수 없어요. 스탬프는 남아요.`,
    yes: "네, 지울게요",
    no: "아니요",
    removeError: "사진을 지우지 못했어요. 잠시 뒤 다시 해 보세요.",
    alt: (name) => `${name}에서 찍은 관찰 사진`,
  },
  en: {
    title: "Observation photos",
    take: "Take / choose a photo",
    retake: "Take again",
    noFace: "Keep faces out of the photo",
    deviceOnly: "Photos are saved on this device only (never sent to a server)",
    saving: "Saving the photo…",
    saved: "Photo added to your notebook!",
    saveError: "Couldn't save the photo. This browser may be blocking storage. You can still finish the mission.",
    notImage: "Please choose a photo file.",
    loadError: "Couldn't load the photo.",
    missing: "This photo was removed from this device.",
    empty: "No photos yet. Try a photo mission on a spot card!",
    count: (n) => `${n} photo${n === 1 ? "" : "s"}`,
    remove: "Delete photo",
    removeAsk: "Delete this photo? The stamp stays.",
    removeAll: "Delete all photos",
    removeAllAsk: (n) => `Delete all ${n} photo${n === 1 ? "" : "s"}? This can't be undone. Stamps stay.`,
    yes: "Yes, delete",
    no: "No",
    removeError: "Couldn't delete the photo. Please try again in a moment.",
    alt: (name) => `Observation photo taken at ${name}`,
  },
  ja: {
    title: "観察写真",
    take: "写真をとる / えらぶ",
    retake: "もう一度とる",
    noFace: "顔がうつらないようにとろう",
    deviceOnly: "写真はこの端末だけに保存されます（サーバーには送りません）",
    saving: "写真を保存中…",
    saved: "手帳に写真をはったよ！",
    saveError: "写真を保存できませんでした。このブラウザは保存がブロックされているかもしれません。ミッション完了はそのままできます。",
    notImage: "写真ファイルだけ選べます。",
    loadError: "写真を読みこめませんでした。",
    missing: "写真はこの端末から消えました。",
    empty: "まだ写真がありません。名所カードの写真ミッションでとってみよう！",
    count: (n) => `写真${n}枚`,
    remove: "写真を消す",
    removeAsk: "この写真を消しますか？スタンプは残ります。",
    removeAll: "写真を全部消す",
    removeAllAsk: (n) => `写真${n}枚を全部消しますか？もとに戻せません。スタンプは残ります。`,
    yes: "はい、消します",
    no: "いいえ",
    removeError: "写真を消せませんでした。少ししてからもう一度やってみてください。",
    alt: (name) => `${name}でとった観察写真`,
  },
  zh: {
    title: "觀察照片",
    take: "拍照 / 選照片",
    retake: "重新拍",
    noFace: "拍照時不要拍到臉",
    deviceOnly: "照片只儲存在這台裝置（不會傳到伺服器）",
    saving: "正在儲存照片…",
    saved: "照片貼到手冊了！",
    saveError: "無法儲存照片。這個瀏覽器可能封鎖了儲存。任務仍然可以完成。",
    notImage: "只能選照片檔案。",
    loadError: "無法讀取照片。",
    missing: "這張照片已從這台裝置刪除。",
    empty: "還沒有照片。在景點卡的拍照任務拍拍看吧！",
    count: (n) => `照片 ${n} 張`,
    remove: "刪除照片",
    removeAsk: "要刪除這張照片嗎？印章會留下。",
    removeAll: "刪除全部照片",
    removeAllAsk: (n) => `要刪除全部 ${n} 張照片嗎？無法復原。印章會留下。`,
    yes: "是，刪除",
    no: "否",
    removeError: "無法刪除照片，請稍後再試。",
    alt: (name) => `在${name}拍的觀察照片`,
  },
};
