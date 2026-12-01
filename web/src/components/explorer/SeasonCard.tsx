// 계절 카드 하나 — 출현종 수, ㎡당 개체수, ㎡당 생물량(아이콘 다섯 칸), 이 계절 대표 친구(수산물은 바구니 표시).
import { SEASON_TEXT, TAXON_TEXT, type UiText } from "@/lib/explorer-i18n";
import type { Lang } from "@/lib/explorer-types";
import { FEW_SAMPLES, fishMeta, levelOf, roundNumber, yearRange, type Season, type SeaLifeStat, type Taxon } from "@/lib/sea-life";

const LOCALE: Record<Lang, string> = { ko: "ko-KR", en: "en-US", ja: "ja-JP", zh: "zh-TW" };

export function SeasonCard({ season, cell, taxon, maxBiomass, tone, lang, t }: {
  season: Season; cell: SeaLifeStat | null; taxon: Taxon; maxBiomass: number; tone: string; lang: Lang; t: UiText;
}) {
  const head = (
    <div className="flex items-center justify-between gap-2">
      <span className="font-display text-2xl">
        <span aria-hidden="true">{SEASON_TEXT[season].icon}</span> {SEASON_TEXT[season].name[lang]}
      </span>
      {cell && cell.samples < FEW_SAMPLES && (
        <span className="rounded-pill border-2 border-dashed border-kid-ink bg-white px-2 py-0.5 text-[13px]">{t.seaFew}</span>
      )}
    </div>
  );

  if (!cell) {
    return (
      <div className="flex flex-col gap-3 rounded-card border-[2.5px] border-dashed border-kid-ink bg-white p-4">
        {head}
        <p className="text-[15px] text-kid-ink/70">🫧 {t.seaNoData}</p>
      </div>
    );
  }

  const level = levelOf(cell.biomass, maxBiomass);
  const icon = TAXON_TEXT[taxon].icon;
  const locale = LOCALE[lang];

  return (
    <div className={`flex flex-col gap-3 rounded-card border-[2.5px] border-kid-ink p-4 shadow-[3px_3px_0_var(--color-kid-ink)] ${tone}`}>
      {head}

      {/* 출현종 수 — 가장 크게 */}
      <div className="flex items-baseline gap-1.5">
        <span className="text-[15px]">{t.seaSpecies}</span>
        <span className="font-display text-[40px] leading-none">{cell.species_count}</span>
        <span className="text-lg">{t.seaSpeciesUnit}</span>
      </div>

      {/* 생물량 — 아이콘 다섯 칸 중 몇 칸 */}
      <div>
        <div className="text-[15px]">{t.seaBiomass}</div>
        <div className="mt-0.5 flex items-center gap-2">
          <span className="text-xl tracking-tight" role="img" aria-label={`${level} / 5`}>
            {Array.from({ length: 5 }, (_, i) => (
              <span key={i} className={i < level ? "" : "opacity-20 grayscale"}>{icon}</span>
            ))}
          </span>
          <span className="text-[15px]">{cell.biomass != null ? `${roundNumber(cell.biomass, locale)} g` : "—"}</span>
        </div>
      </div>

      {/* 개체수 — 해조류는 자료 없음 */}
      <div className="text-[15px]">
        {cell.density != null ? (
          <>
            {t.seaDensity} <b className="text-lg">{roundNumber(cell.density, locale)}</b> {t.seaDensityUnit}
          </>
        ) : (
          <span className="text-kid-ink/70">{t.seaNoDensity}</span>
        )}
      </div>

      {/* 이 계절 대표 친구 — 수산물(어종)은 바구니 표시 */}
      <div>
        <div className="text-[15px]">{t.seaTop}</div>
        <ul className="mt-1 flex flex-wrap gap-1.5" lang="ko">
          {cell.top_species.map((name) => {
            const isCatch = cell.catch_species.includes(name);
            return (
              <li
                key={name}
                className={`rounded-pill border-2 border-kid-ink px-2.5 py-0.5 text-[15px] ${isCatch ? "bg-kid-yellow" : "bg-white"}`}
              >
                {isCatch && <span role="img" aria-label={t.seaCatch}>🧺 </span>}
                {name}
              </li>
            );
          })}
        </ul>
      </div>

      {/* 그 바다에서 잡히는 물고기 — 수협 위판 기록 (저서동물 줄에만 있음) */}
      {cell.fish_species.length > 0 && (
        <div>
          <div className="text-[15px]">
            <span aria-hidden="true">🐟 </span>
            {t.seaFish}
          </div>
          <ul className="mt-1 flex flex-wrap gap-1.5" lang="ko">
            {cell.fish_species.map((name) => (
              <li key={name} className="rounded-pill border-2 border-kid-ink bg-kid-sky px-2.5 py-0.5 text-[15px]">{name}</li>
            ))}
          </ul>
          <div className="mt-1 text-[13px] text-kid-ink/70">{fishMeta(t.seaFishMeta, cell.fish_days, cell.fish_count)}</div>
        </div>
      )}

      <div className="mt-auto text-[13px] text-kid-ink/70">
        {t.seaSamples} {cell.samples}{t.seaTimes} · {yearRange(cell.years)}
      </div>
    </div>
  );
}
