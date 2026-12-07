// 관리자 "해안 명소(꼬마 탐험대)" 목록 표.
// 폰 폭(375px)에서는 번호 · 권역 · 종류 · 안내 표시를 이름 아래 한 줄로 접어 표가 깨지지 않게 합니다.
import { btnSmall } from "@/components/ui";
import { COAST_KIND_LABELS, COAST_REGION_LABELS, type AdminCoastSpot } from "@/lib/adminCoast";
import { StatusBadge } from "./StatusBadge";

export function AdminCoastTable({
  spots,
  busyId,
  onEdit,
  onSetHidden,
}: {
  spots: AdminCoastSpot[];
  busyId: string | null;
  onEdit: (spot: AdminCoastSpot) => void;
  onSetHidden: (spot: AdminCoastSpot, hidden: boolean) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-card border border-line bg-surface">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-line text-xs text-muted">
          <tr>
            <th scope="col" className="hidden px-4 py-3 font-semibold md:table-cell">번호</th>
            <th scope="col" className="px-3 py-3 font-semibold md:px-4">해안 명소</th>
            <th scope="col" className="hidden px-4 py-3 font-semibold md:table-cell">권역</th>
            <th scope="col" className="hidden px-4 py-3 font-semibold md:table-cell">종류</th>
            <th scope="col" className="hidden px-4 py-3 font-semibold md:table-cell">주의 · 공식 링크</th>
            <th scope="col" className="px-2 py-3 font-semibold md:px-4">상태</th>
            <th scope="col" className="px-3 py-3 text-right font-semibold md:px-4">
              <span className="sr-only">동작</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {spots.map((spot) => {
            const regionText = COAST_REGION_LABELS[spot.region] ?? spot.region;
            const kindText = COAST_KIND_LABELS[spot.kind] ?? spot.kind;
            const refSummary = [spot.caution ? "주의 있음" : null, spot.official_url ? "공식 링크" : null]
              .filter(Boolean)
              .join(" · ");
            return (
              <tr key={spot.id} className="border-b border-line last:border-b-0">
                <td className="hidden whitespace-nowrap px-4 py-3 text-muted md:table-cell">{spot.id}</td>
                <td className="px-3 py-3 font-medium text-ink md:px-4">
                  <span className="block break-words">{spot.name}</span>
                  {spot.kid_tip && (
                    <span className="mt-0.5 line-clamp-1 block text-xs font-normal text-muted">
                      {spot.kid_tip}
                    </span>
                  )}
                  <span className="mt-0.5 block text-xs font-normal text-muted md:hidden">
                    {spot.id} · {regionText} · {kindText}
                    {refSummary ? ` · ${refSummary}` : ""}
                  </span>
                </td>
                <td className="hidden whitespace-nowrap px-4 py-3 md:table-cell">{regionText}</td>
                <td className="hidden whitespace-nowrap px-4 py-3 md:table-cell">{kindText}</td>
                <td className="hidden whitespace-nowrap px-4 py-3 text-xs text-muted md:table-cell">
                  {refSummary || "—"}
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
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
