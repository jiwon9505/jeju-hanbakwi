"use client";

// 관찰 사진: 고르기 → 줄이기 → 기기(IndexedDB)에 저장 → 수첩 스탬프에 표시, 그리고 보여 주기 · 지우기.
// 화면은 이 파일의 함수만 부르고, 저장소가 막혀도 던지지 않고 결과(성공 여부)로만 알려요.
// 사진은 이 기기 밖으로 나가지 않습니다 — 여기에도, lib/photo-store.ts 에도 네트워크 코드가 없어요.
import { useEffect, useState } from "react";
import { updateProgress, useProgress } from "./useProgress";
import { attachPhoto, detachAllPhotos, detachPhoto, reconcilePhotos } from "@/lib/photo-log";
import { clearPhotos, deletePhoto, downscalePhoto, loadPhoto, savePhoto, storedPhotoIds } from "@/lib/photo-store";
import type { Stamp } from "@/lib/progress";

export type TakeResult = "ok" | "not-image" | "error";

/** 고른 파일을 줄여 저장하고 스탬프에 붙여요 */
export async function takePhoto(missionId: string, stamp: Stamp, file: File): Promise<TakeResult> {
  if (file.type && !file.type.startsWith("image/")) return "not-image";
  let small: Blob;
  try {
    small = await downscalePhoto(file);
  } catch {
    return "not-image";
  }
  try {
    await savePhoto(missionId, small);
  } catch {
    return "error";
  }
  updateProgress((p) => attachPhoto(p, missionId, stamp, Date.now()));
  return "ok";
}

export async function removePhoto(missionId: string): Promise<boolean> {
  try {
    await deletePhoto(missionId);
  } catch {
    return false;
  }
  updateProgress((p) => detachPhoto(p, missionId));
  return true;
}

export async function removeAllPhotos(): Promise<boolean> {
  try {
    await clearPhotos();
  } catch {
    return false;
  }
  updateProgress(detachAllPhotos);
  return true;
}

/** 수첩을 열 때 한 번: 기기에서 사라진 사진의 표시를 떼고, 수첩에 없는 사진은 지워요. 저장소가 막히면 아무것도 안 해요 */
export function useReconcilePhotos(): void {
  const p = useProgress();
  const marked = Object.values(p.stamps).some((s) => s.photo !== undefined);
  useEffect(() => {
    let alive = true;
    storedPhotoIds()
      .then(async (ids) => {
        if (!alive) return;
        const { missing, orphans } = reconcilePhotos(p, ids);
        await Promise.all(orphans.map((id) => deletePhoto(id).catch(() => undefined)));
        if (alive && missing.length) updateProgress((cur) => missing.reduce(detachPhoto, cur));
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
    // 수첩을 연 때와, 사진이 처음 생기거나 모두 없어질 때만 맞춰 봐요(사진을 찍는 동안 지우지 않게)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [marked]);
}

export type PhotoView = { status: "none" | "loading" | "ready" | "missing" | "error"; url: string | null };

/** 스탬프에 붙은 사진을 화면에 보일 주소로. savedAt 이 바뀌면(다시 찍으면) 새로 읽어요 */
export function usePhotoUrl(missionId: string, savedAt: number | undefined): PhotoView {
  const [view, setView] = useState<{ key: string; status: PhotoView["status"]; url: string | null } | null>(null);
  const key = `${missionId}:${savedAt ?? ""}`;

  useEffect(() => {
    if (savedAt === undefined) return;
    let alive = true;
    let url: string | null = null;
    loadPhoto(missionId)
      .then((blob) => {
        if (!alive) return;
        if (!blob) return setView({ key, status: "missing", url: null });
        url = URL.createObjectURL(blob);
        setView({ key, status: "ready", url });
      })
      .catch(() => alive && setView({ key, status: "error", url: null }));
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [missionId, savedAt, key]);

  if (savedAt === undefined) return { status: "none", url: null };
  // 아직 이번 사진을 읽지 못했으면 '불러오는 중'(이전 사진 주소를 잠깐이라도 보이지 않게)
  if (!view || view.key !== key) return { status: "loading", url: null };
  return { status: view.status, url: view.url };
}
