// 관리자 "사용자" 목록 표.
// 폰 폭(375px)에서 표가 깨지지 않게 덜 중요한 칸(가입일 · 찜 · 일정)을 숨기고 이메일 아래 한 줄로 보여 줍니다.
import { btnSmall } from "@/components/ui";
import type { AdminUser } from "@/lib/admin";
import { StatusBadge } from "./StatusBadge";

function shortDate(iso: string): string {
  return iso.slice(0, 10);
}

export function AdminUserTable({
  users,
  myId,
  busyId,
  onSuspend,
}: {
  users: AdminUser[];
  myId: string;
  busyId: string | null;
  onSuspend: (user: AdminUser, suspended: boolean) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-card border border-line bg-surface">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-line text-xs text-muted">
          <tr>
            <th scope="col" className="px-3 py-3 font-semibold md:px-4">이메일</th>
            <th scope="col" className="hidden px-4 py-3 font-semibold md:table-cell">가입일</th>
            <th scope="col" className="hidden px-4 py-3 font-semibold md:table-cell">찜</th>
            <th scope="col" className="hidden px-4 py-3 font-semibold md:table-cell">일정</th>
            <th scope="col" className="px-2 py-3 font-semibold md:px-4">상태</th>
            <th scope="col" className="px-3 py-3 text-right font-semibold md:px-4">
              <span className="sr-only">동작</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => {
            const isMe = user.id === myId;
            return (
              <tr key={user.id} className="border-b border-line last:border-b-0">
                <td className="px-3 py-3 md:px-4">
                  <div className="flex flex-wrap items-center gap-1.5 font-medium text-ink">
                    <span className="break-all">{user.email ?? "(이메일 없음)"}</span>
                    {isMe && (
                      <span className="rounded-pill bg-sand px-2 py-0.5 text-[16px] font-semibold text-muted">
                        나
                      </span>
                    )}
                  </div>
                  <span className="mt-0.5 block text-xs text-muted md:hidden">
                    {shortDate(user.created_at)} · 찜 {user.favorite_count} · 일정 {user.trip_count}
                  </span>
                </td>
                <td className="hidden whitespace-nowrap px-4 py-3 text-muted md:table-cell">
                  {shortDate(user.created_at)}
                </td>
                <td className="hidden whitespace-nowrap px-4 py-3 text-muted md:table-cell">{user.favorite_count}</td>
                <td className="hidden whitespace-nowrap px-4 py-3 text-muted md:table-cell">{user.trip_count}</td>
                <td className="whitespace-nowrap px-2 py-3 md:px-4">
                  <StatusBadge warn={user.suspended}>{user.suspended ? "정지" : "정상"}</StatusBadge>
                </td>
                <td className="px-3 py-3 text-right md:px-4">
                  {isMe ? (
                    <span className="text-xs text-muted">본인 보호</span>
                  ) : (
                    <button
                      type="button"
                      disabled={busyId === user.id}
                      onClick={() => onSuspend(user, !user.suspended)}
                      className={btnSmall}
                    >
                      {user.suspended ? "정지 해제" : "이용 정지"}
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
