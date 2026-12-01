// 한눈에 보기 — 권역(줄) × 계절(칸) 동그라미 판. 동그라미 넓이 = ㎡당 생물량, 안의 숫자 = 출현종 수.
// 물고기 보기에서는 넓이 · 숫자 모두 수협에 올라온 물고기 종 수 (lib/sea-life.ts 의 glanceValue).
// 줄을 누르면 그 권역이 아래 계절 카드에 펼쳐집니다.
// 넓은 화면에서는 옆의 계절 카드 높이만큼 늘어나 빈 여백이 생기지 않게, 내용 크기로 세로 가운데(lg:self-center)에 둡니다.
import { REGION_ORDER } from "@/lib/explorer-data";
import { REGION_TEXT, SEASON_TEXT, type UiText } from "@/lib/explorer-i18n";
import type { Lang, RegionKey } from "@/lib/explorer-types";
import { bubbleSize, cellFor, FEW_SAMPLES, glanceMax, glanceValue, SEASONS, viewTaxon, type SeaLifeStat, type SeaView } from "@/lib/sea-life";

const DOT: Record<RegionKey, string> = { north: "bg-kid-mint", east: "bg-kid-yellow", south: "bg-kid-coral", west: "bg-kid-lime" };

export function SeaGlance({ items, view, region, onPick, lang, t }: {
  items: SeaLifeStat[]; view: SeaView; region: RegionKey; onPick: (r: RegionKey) => void; lang: Lang; t: UiText;
}) {
  const max = glanceMax(items, view);

  return (
    <div className="rounded-card border-[2.5px] border-kid-ink bg-white p-3.5 lg:self-center">
      <div className="font-display text-xl">{t.seaGlance}</div>
      <p className="mt-1 text-[15px] text-kid-ink/70">{view === "fish" ? t.seaGlanceNoteFish : t.seaGlanceNote}</p>
      <div className="mt-2.5 grid grid-cols-[56px_repeat(4,minmax(0,1fr))] items-center gap-y-1 text-center">
        <span />
        {SEASONS.map((s) => (
          <span key={s} className="text-[15px]">
            <span aria-hidden="true">{SEASON_TEXT[s].icon}</span> {SEASON_TEXT[s].name[lang]}
          </span>
        ))}
        {REGION_ORDER.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => onPick(r)}
            aria-pressed={r === region}
            className={`col-span-5 grid grid-cols-subgrid items-center rounded-xl py-1 ${r === region ? "bg-kid-sky outline-[2.5px] outline-kid-ink outline" : ""}`}
          >
            <span className="text-left text-lg pl-1">{REGION_TEXT[r][lang][0]}</span>
            {SEASONS.map((s) => {
              const cell = cellFor(items, viewTaxon(view), r, s);
              const value = glanceValue(cell, view);
              const size = bubbleSize(value.size, max);
              return (
                <span key={s} className="flex h-[52px] items-center justify-center">
                  {cell && value.label != null && size > 0 ? (
                    <span
                      className={`flex items-center justify-center rounded-full border-2 border-kid-ink text-[13px] ${DOT[r]} ${cell.samples < FEW_SAMPLES ? "border-dashed opacity-70" : ""}`}
                      style={{ width: size, height: size }}
                      title={`${view === "fish" ? t.seaFishKinds : t.seaSpecies} ${value.label}`}
                    >
                      {size >= 26 ? value.label : ""}
                    </span>
                  ) : (
                    <span className="text-kid-ink/40">·</span>
                  )}
                </span>
              );
            })}
          </button>
        ))}
      </div>
    </div>
  );
}
