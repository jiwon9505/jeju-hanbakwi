"use client";

// 관리자 "여행지" 탭 상태: 검색 · 숨김 필터 · 커서 페이징 · 추가 · 부분 수정 · 숨김/다시 보이기.
import { useCallback, useState } from "react";
import { createAdminSpot, errorMessage, fetchAdminSpots, patchAdminSpot } from "@/lib/api";
import {
  adminSpotsQuery,
  createBody,
  patchBody,
  type AdminSpot,
  type HiddenFilter,
  type SpotFormValues,
} from "@/lib/admin";
import { useCursorList } from "./useCursorList";

const PAGE_SIZE = 20;

export function useAdminSpots(token: string, q: string, hidden: HiddenFilter, size: number = PAGE_SIZE) {
  const [busyId, setBusyId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchPage = useCallback(
    (cursor: number | null) => fetchAdminSpots(token, { q, hidden, cursor, size }),
    [token, q, hidden, size],
  );
  const cursor = useCursorList<AdminSpot>(adminSpotsQuery({ q, hidden, size }), fetchPage);

  async function setHidden(spot: AdminSpot, nextHidden: boolean) {
    setBusyId(spot.id);
    setActionError(null);
    try {
      const updated = await patchAdminSpot(token, spot.id, { hidden: nextHidden });
      // "보이는 곳" 또는 "숨긴 곳"만 보는 중이라면 바뀐 줄을 현재 목록에서 뺍니다.
      if ((hidden === "false" && updated.hidden) || (hidden === "true" && !updated.hidden)) {
        cursor.remove(updated.id);
      } else {
        cursor.replace(updated);
      }
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  /** 추가(editing === null) 또는 부분 수정(editing !== null). 실패 시 오류 문구를 던져 폼 안에 보여 줍니다. */
  async function saveSpot(editing: AdminSpot | null, values: SpotFormValues): Promise<void> {
    if (editing === null) {
      const created = await createAdminSpot(token, createBody(values));
      if (hidden !== "true") cursor.prepend(created);
      return;
    }
    const changes = patchBody(editing, values);
    if (Object.keys(changes).length === 0) {
      throw new Error("고칠 내용이 없어요. 바꿀 칸을 수정한 뒤 저장해 주세요.");
    }
    const updated = await patchAdminSpot(token, editing.id, changes);
    cursor.replace(updated);
  }

  return { ...cursor, busyId, actionError, setHidden, saveSpot };
}
