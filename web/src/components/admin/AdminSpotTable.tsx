// 관리자 "여행지" 목록 표.
// 삭제 대신 "숨김 / 다시 보이기"를 쓰고, 폰 폭(375px)에서는 보조 칸을 이름 아래 한 줄로 접어 표가 깨지지 않게 합니다.
import { btnSmall } from "@/components/ui";
import type { AdminSpot } from "@/lib/admin";
import { StatusBadge } from "./StatusBadge";

const SOURCE_LABELS: Record<string, string> = {
  sample: "샘플",
  tourapi: "관광공사",
  admin: "관리자",
};

export function AdminSpotTable({
  spots,
  busyId,
  onEdit,
  onSetHidden,
}: {
  spots: AdminSpot[];
  busyId: number | null;
  onEdit: (spot: AdminSpot) => void;
  onSetHidden: (spot: AdminSpot, hidden: boolean) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-card border border-line bg-surface">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-line text-xs text-muted">
          <tr>
            <th scope="col" className="hidden px-4 py-3 font-semibold md:table-cell">번호</th>
            <th scope="col" className="px-3 py-3 font-semibold md:px-4">이름</th>
            <th scope="col" className="hidden px-4 py-3 font-semibold md:table-cell">분류</th>
            <th scope="col" className="hidden px-4 py-3 font-semibold md:table-cell">지역</th>
            <th scope="col" className="hidden px-4 py-3 font-semibold md:table-cell">실내외</th>
            <th scope="col" className="hidden px-4 py-3 font-semibold md:table-cell">출처</th>
            <th scope="col" className="px-2 py-3 font-semibold md:px-4">상태</th>
            <th scope="col" className="px-3 py-3 text-right font-semibold md:px-4">
              <span className="sr-only">동작</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {spots.map((spot) => (
            <tr key={spot.id} className="border-b border-line last:border-b-0">
              <td className="hidden whitespace-nowrap px-4 py-3 text-muted md:table-cell">{spot.id}</td>
              <td className="px-3 py-3 font-medium text-ink md:px-4">
                <span className="block break-words">{spot.title}</span>
                <span className="mt-0.5 block text-xs font-normal text-muted md:hidden">
                  {spot.id}번 · {spot.category} · {spot.area} · {spot.indoor ? "실내" : "실외"} ·{" "}
                  {SOURCE_LABELS[spot.source] ?? spot.source}
                </span>
              </td>
              <td className="hidden whitespace-nowrap px-4 py-3 md:table-cell">{spot.category}</td>
              <td className="hidden whitespace-nowrap px-4 py-3 md:table-cell">{spot.area}</td>
              <td className="hidden whitespace-nowrap px-4 py-3 md:table-cell">{spot.indoor ? "실내" : "실외"}</td>
              <td className="hidden whitespace-nowrap px-4 py-3 text-muted md:table-cell">
                {SOURCE_LABELS[spot.source] ?? spot.source}
              </td>
              <td className="whitespace-nowrap px-2 py-3 md:px-4">
                <StatusBadge warn={spot.hidden}>{spot.hidden ? "숨김" : "보임"}</StatusBadge>
              </td>
              <td className="px-3 py-3 md:px-4">
                <div className="flex flex-col items-end gap-1.5 md:flex-row md:justify-end md:gap-2">
                  <button type="button" onClick={() => onEdit(spot)} className={btnSmall}>
                    수정
                  </button>
                  <button
                    type="button"
                    disabled={busyId === spot.id}
                    onClick={() => onSetHidden(spot, !spot.hidden)}
                    className={btnSmall}
                  >
                    {spot.hidden ? "다시 보이기" : "숨김"}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
