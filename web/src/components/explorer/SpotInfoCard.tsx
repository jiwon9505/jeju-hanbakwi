// 명소 정보 카드: 📍 주소 · ⏱ 추천 시간 · 🔍 탐험 포인트, 그리고 맨 아래 출처 · 확인한 날.
// 값이 없는 칸은 숨기고, 확인 안 된 것은 '검증 필요' + 공식 안내 링크로 보냅니다(지어내지 않기).
// 계산은 lib/spot-info.ts(순수 함수), 여기서는 그리기만 해요.
import type { LoadStatus } from "@/hooks/useCoastSpots";
import { SPOT_INFO_TEXT, sourceLabel, stayLabel, verifyLabel, type SpotInfoView } from "@/lib/spot-info";
import type { Lang } from "@/lib/explorer-types";

export function SpotInfoCard({ status, view, lang }: { status: LoadStatus; view: SpotInfoView | null; lang: Lang }) {
  const t = SPOT_INFO_TEXT[lang];
  if (status === "loading") return <p className="animate-pulse text-[15px] text-kid-ink/70" aria-busy="true">{t.loading}</p>;
  if (status === "error") return <p className="text-[15px] text-kid-ink/70" role="status">🔌 {t.error}</p>;
  if (!view) return null; // 서버 자료에 없는 명소: 그리지 않음

  const stay = stayLabel(view.stayMinutes, lang);
  const verify = verifyLabel(view, lang);
  const factName = { hours: t.hours, fee: t.fee, closed: t.closed };
  return (
    <div className="flex flex-col gap-2 rounded-xl border-2 border-kid-ink bg-white px-3.5 py-3 text-base">
      {view.address && (
        <p>
          <span aria-hidden>📍 </span>
          <b>{t.address}</b> <span lang="ko">{view.address}</span>
        </p>
      )}
      {stay && (
        <p>
          <span aria-hidden>⏱ </span>
          {stay}
        </p>
      )}
      {view.points.length > 0 && (
        <div>
          <p>
            <span aria-hidden>🔍 </span>
            <b>{t.points}</b>
            {lang !== "ko" && <span className="text-kid-ink/70"> ({t.koOnly})</span>}
          </p>
          <ul lang="ko" className="mt-1 flex flex-wrap gap-1.5">
            {view.points.map((p) => (
              <li key={p} className="rounded-pill border-2 border-kid-ink bg-kid-sky px-2.5 py-0.5 text-[15px]">{p}</li>
            ))}
          </ul>
        </div>
      )}
      {view.alwaysOpen && <p className="text-[15px]">🕘 {t.alwaysOpen}</p>}
      {view.facts.map((f) => (
        <p key={f.key} className="text-[15px]">
          <b>{factName[f.key]}</b> <span lang="ko">{f.value}</span>
        </p>
      ))}
      {verify && (
        <p className="flex flex-wrap items-center gap-2 text-[15px]">
          <span className="rounded-pill border-2 border-kid-ink bg-kid-yellow-light px-2.5 py-0.5">⚠️ {verify}</span>
          {view.officialUrl && (
            <a href={view.officialUrl} target="_blank" rel="noopener noreferrer" className="underline">
              {t.official} ↗
            </a>
          )}
        </p>
      )}
      <p className="border-t border-kid-ink/20 pt-1.5 text-[13px] text-kid-ink/70">{sourceLabel(view, lang)}</p>
    </div>
  );
}
