"use client";

// 관리자 "해안 명소(꼬마 탐험대)" 탭 상태: 검색 · 권역/숨김 필터 · 글자 커서 페이징 · 추가/수정/숨김.
import { useCallback, useState } from "react";
import { createAdminCoastSpot, errorMessage, fetchAdminCoastSpots, patchAdminCoastSpot } from "@/lib/api";
import type { HiddenFilter } from "@/lib/admin";
import {
  adminCoastSpotsQuery,
  createCoastBody,
  patchCoastBody,
  type AdminCoastSpot,
  type CoastFormValues,
} from "@/lib/adminCoast";
import { useCursorList } from "./useCursorList";

const PAGE_SIZE = 20;

export function useAdminCoastSpots(
  token: string,
  q: string,
  region: string,
  hidden: HiddenFilter,
  size: number = PAGE_SIZE,
) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchPage = useCallback(
    (cursor: string | null) => fetchAdminCoastSpots(token, { q, region, hidden, cursor, size }),
    [token, q, region, hidden, size],
  );
  const cursor = useCursorList<AdminCoastSpot, string>(adminCoastSpotsQuery({ q, region, hidden, size }), fetchPage);

  async function setHidden(spot: AdminCoastSpot, nextHidden: boolean) {
    setBusyId(spot.id);
    setActionError(null);
    try {
      const updated = await patchAdminCoastSpot(token, spot.id, { hidden: nextHidden });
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

  async function saveCoastSpot(editing: AdminCoastSpot | null, values: CoastFormValues): Promise<void> {
    if (editing === null) {
      const created = await createAdminCoastSpot(token, createCoastBody(values));
      if (hidden !== "true" && (!region || created.region === region)) {
        cursor.prepend(created);
      }
      return;
    }
    const changes = patchCoastBody(editing, values);
    if (Object.keys(changes).length === 0) {
      throw new Error("고칠 내용이 없어요. 바꿀 칸을 수정한 뒤 저장해 주세요.");
    }
    const updated = await patchAdminCoastSpot(token, editing.id, changes);
    if (region && updated.region !== region) {
      cursor.remove(updated.id);
    } else {
      cursor.replace(updated);
    }
  }

  return { ...cursor, busyId, actionError, setHidden, saveCoastSpot };
}
