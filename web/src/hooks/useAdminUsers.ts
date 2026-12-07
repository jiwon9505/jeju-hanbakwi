"use client";

// 관리자 "사용자" 탭 상태: 이메일 검색 · 커서 페이징 · 이용 정지/해제.
import { useCallback, useState } from "react";
import { errorMessage, fetchAdminUsers, patchAdminUser } from "@/lib/api";
import { adminUsersQuery, type AdminUser } from "@/lib/admin";
import { useCursorList } from "./useCursorList";

const PAGE_SIZE = 20;

export function useAdminUsers(token: string, q: string, size: number = PAGE_SIZE) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchPage = useCallback(
    (cursor: number | null) => fetchAdminUsers(token, { q, cursor, size }),
    [token, q, size],
  );
  const cursor = useCursorList<AdminUser>(adminUsersQuery({ q, size }), fetchPage);

  async function setSuspended(user: AdminUser, suspended: boolean) {
    setBusyId(user.id);
    setActionError(null);
    try {
      const updated = await patchAdminUser(token, user.id, suspended);
      cursor.replace(updated);
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  return { ...cursor, busyId, actionError, setSuspended };
}
