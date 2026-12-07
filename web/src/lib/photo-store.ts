// 관찰 사진을 이 기기의 IndexedDB 에만 넣고 꺼내는 곳. 네트워크로 보내는 코드는 여기에 없습니다.
// 저장 전에 캔버스로 긴 변 1024px JPEG 로 다시 그려요 — 크기가 작아지고, 사진 속 위치(GPS) 같은
// 메타데이터도 함께 떨어집니다. 저장소가 막힌 브라우저(사생활 보호 창 등)에서는 오류만 돌려주고 화면은 살아 있어요.
import { fitSize, PHOTO_MAX_SIDE } from "./photo-log";

const DB_NAME = "kkoma-photos";
const STORE = "photos";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error ?? new Error("indexedDB open failed"));
      req.onblocked = () => reject(new Error("indexedDB blocked"));
    } catch (e) {
      reject(e);
    }
  });
}

/** 저장소 하나를 열어 일을 시키고, 끝나면 닫아요 */
async function withStore<T>(mode: IDBTransactionMode, work: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const req = work(tx.objectStore(STORE));
      let result: T;
      req.onsuccess = () => (result = req.result);
      tx.oncomplete = () => resolve(result);
      tx.onerror = () => reject(tx.error ?? new Error("indexedDB failed"));
      tx.onabort = () => reject(tx.error ?? new Error("indexedDB aborted"));
    });
  } finally {
    db.close();
  }
}

/** 고른 사진을 긴 변 1024px JPEG 로 줄여요. 그림 파일이 아니면 실패 */
export async function downscalePhoto(file: Blob, max = PHOTO_MAX_SIDE): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  try {
    const { width, height } = fitSize(bitmap.width, bitmap.height, max);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no canvas");
    ctx.drawImage(bitmap, 0, 0, width, height);
    return await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/jpeg", 0.82));
  } finally {
    bitmap.close();
  }
}

export async function savePhoto(missionId: string, blob: Blob): Promise<void> {
  await withStore("readwrite", (s) => s.put(blob, missionId));
}

/** 없으면 null */
export async function loadPhoto(missionId: string): Promise<Blob | null> {
  const v = await withStore<unknown>("readonly", (s) => s.get(missionId));
  return v instanceof Blob ? v : null;
}

export async function deletePhoto(missionId: string): Promise<void> {
  await withStore("readwrite", (s) => s.delete(missionId));
}

export async function clearPhotos(): Promise<void> {
  await withStore("readwrite", (s) => s.clear());
}

export async function storedPhotoIds(): Promise<string[]> {
  const keys = await withStore("readonly", (s) => s.getAllKeys());
  return keys.filter((k): k is string => typeof k === "string");
}
