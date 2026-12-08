// 물고기 보기의 계절 카드 — 그 바다 수협에 올라온 물고기 종 수와, 이 계절 대표 물고기.
// 대표 물고기는 수산 생물 카드의 칩(흰색 · 수산물 노랑)과 구분되게 민트색 + 🐟 표시로 그립니다.
import { SEASON_TEXT, type UiText } from "@/lib/explorer-i18n";
import type { Lang } from "@/lib/explorer-types";
import { htmlLang } from "@/lib/explorer";
import { seaName } from "@/lib/sea-names";
import { fishMeta, hasViewData, type Season, type SeaLifeStat } from "@/lib/sea-life";

export function FishSeasonCard({ season, cell, tone, lang, t }: {
  season: Season; cell: SeaLifeStat | null; tone: string; lang: Lang; t: UiText;
}) {
  const head = (
    <span className="font-display text-2xl">
      <span aria-hidden="true">{SEASON_TEXT[season].icon}</span> {SEASON_TEXT[season].name[lang]}
    </span>
  );

  if (!hasViewData(cell, "fish")) {
    return (
      <div className="flex flex-col gap-3 rounded-card border-[2.5px] border-dashed border-kid-ink bg-white p-4">
        {head}
        <p className="text-[19px] text-kid-ink/70">🫧 {t.seaNoData}</p>
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-3 rounded-card border-[2.5px] border-kid-ink p-4 shadow-[3px_3px_0_var(--color-kid-ink)] ${tone}`}>
      {head}

      {/* 올라온 물고기 종 수 — 가장 크게 */}
      <div className="flex items-baseline gap-1.5">
        <span className="text-[19px]">{t.seaFishKinds}</span>
        <span className="font-display text-[40px] leading-none">{cell.fish_count}</span>
        <span className="text-lg">{t.seaSpeciesUnit}</span>
      </div>

      {/* 이 계절 대표 물고기 — 다른 칩과 구분되는 민트색 */}
      <div>
        <div className="text-[19px]">{t.seaFishTop}</div>
        <ul className="mt-1 flex flex-wrap gap-1.5" lang={htmlLang(lang)}>
          {cell.fish_species.map((name) => (
            <li key={name} className="rounded-pill border-2 border-kid-ink bg-kid-mint px-2.5 py-0.5 text-[19px]">
              <span aria-hidden="true">🐟 </span>
              {seaName(name, lang)}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-auto text-[17px] text-kid-ink/70">{fishMeta(t.seaFishMeta, cell.fish_days, cell.fish_count)}</div>
    </div>
  );
}
