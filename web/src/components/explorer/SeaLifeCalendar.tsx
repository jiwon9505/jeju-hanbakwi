"use client";

// 핵심 구성 3 — 바닷속 친구 달력. 마을어장 생물 조사(서버 /sea-life)를 권역 × 계절로 보여 줍니다.
// 수산 생물(저서동물) · 물고기(수협 위판) · 해조류를 골라 한눈에 보기 판에서 권역을 누르면, 아래에 계절 카드 네 장이 펼쳐집니다.
import { useState } from "react";
import { SeaGlance } from "./SeaGlance";
import { ClosedSeasonQuiz } from "./ClosedSeasonQuiz";
import { FishSeasonCard } from "./FishSeasonCard";
import { SeaViewPicture } from "./SeaViewPicture";
import { SeasonCard } from "./SeasonCard";
import { useSeaLife } from "@/hooks/useSeaLife";
import { REGION_ORDER } from "@/lib/explorer-data";
import { REGION_TEXT, TAXON_TEXT, type UiText } from "@/lib/explorer-i18n";
import type { Lang, RegionKey } from "@/lib/explorer-types";
import { cellFor, maxOf, SEASONS, VIEWS, viewTaxon, type SeaView } from "@/lib/sea-life";

const CARD_LIGHT: Record<RegionKey, string> = {
  north: "bg-kid-mint-light",
  east: "bg-kid-yellow-light",
  south: "bg-kid-coral-light",
  west: "bg-kid-lime-light",
};

export function SeaLifeCalendar({ lang, t }: { lang: Lang; t: UiText }) {
  const { status, items } = useSeaLife();
  const [view, setView] = useState<SeaView>("benthos");
  const taxon = viewTaxon(view);
  const [region, setRegion] = useState<RegionKey>(REGION_ORDER[0]);

  return (
    <section id="sealife" className="sea-pattern scroll-mt-4 border-y-[2.5px] border-kid-ink bg-kid-sky">
      <div className="mx-auto max-w-[1200px] px-6 py-14">
        <div className="text-base text-kid-ink/70">{t.sec3Label}</div>
        <h2 className="mt-1.5 font-display text-[clamp(30px,4vw,46px)] leading-tight">
          <span aria-hidden="true">🐠 </span>
          {t.sec4Title}
        </h2>
        <p className="mt-2.5 max-w-[680px] text-lg text-kid-ink/80">{t.sec4Desc}</p>

        {/* 무엇을 볼까: 수산 생물 / 물고기 / 해조류 */}
        {/* 휴대폰에서는 세 칸 한 줄(설명은 숨기고 아이콘 + 이름만), 넓은 화면은 설명까지 */}
        <div role="group" className="mt-6 grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:gap-2.5">
          {VIEWS.map((x) => {
            const on = x === view;
            return (
              <button
                key={x}
                type="button"
                aria-pressed={on}
                onClick={() => setView(x)}
                className={`flex min-h-[56px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-[14px] border-[2.5px] border-kid-ink px-1 py-1.5 text-center sm:flex-row sm:gap-2 sm:px-4 sm:text-left ${
                  on ? "bg-kid-orange text-white shadow-[3px_3px_0_var(--color-kid-ink)]" : "bg-white"
                }`}
              >
                <span className="text-2xl" aria-hidden="true">{TAXON_TEXT[x].icon}</span>
                <span>
                  <span className="block whitespace-nowrap text-lg leading-tight sm:text-xl">{TAXON_TEXT[x].name[lang]}</span>
                  <span className={`hidden text-[13px] sm:block ${on ? "text-white/90" : "text-kid-ink/70"}`}>{TAXON_TEXT[x].hint[lang]}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* 고른 친구들을 그린 그림 — 단추를 바꾸면 그림도 바뀌어요 */}
        <SeaViewPicture view={view} lang={lang} />

        {status === "loading" && (
          <div className="mt-6 flex min-h-[200px] animate-pulse items-center justify-center rounded-card border-[2.5px] border-dashed border-kid-ink bg-white text-lg" aria-busy="true">
            🫧 {t.seaLoading}
          </div>
        )}

        {status === "error" && (
          <div role="status" className="mt-6 flex min-h-[200px] items-center justify-center rounded-card border-[2.5px] border-dashed border-kid-ink bg-white px-4 text-center text-lg">
            🔌 {t.seaError}
          </div>
        )}

        {status === "ok" && items.length === 0 && (
          <div role="status" className="mt-6 rounded-card border-[2.5px] border-dashed border-kid-ink bg-white p-6 text-center text-lg">
            🫧 {t.seaNoData}
          </div>
        )}

        {status === "ok" && items.length > 0 && (
          <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
            <SeaGlance items={items} view={view} region={region} onPick={setRegion} lang={lang} t={t} />

            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-2xl">{REGION_TEXT[region][lang][1]}</span>
                <span className="text-[15px] text-kid-ink/70">{REGION_TEXT[region][lang][2]}</span>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {SEASONS.map((s) =>
                  view === "fish" ? (
                    <FishSeasonCard key={s} season={s} cell={cellFor(items, taxon, region, s)} tone={CARD_LIGHT[region]} lang={lang} t={t} />
                  ) : (
                  <SeasonCard
                    key={s}
                    season={s}
                    cell={cellFor(items, taxon, region, s)}
                    taxon={taxon}
                    maxBiomass={maxOf(items, taxon, "biomass")}
                    tone={CARD_LIGHT[region]}
                    lang={lang}
                    t={t}
                  />
                  ),
                )}
              </div>
            </div>
          </div>
        )}

        {/* 금어기 퀴즈 — 고른 보기의 친구들을 차례로 물어요 */}
        <ClosedSeasonQuiz view={view} lang={lang} t={t} />

        <div className="mt-6 flex flex-col gap-1 text-[13px] text-kid-ink/70">
          <span>{t.seaMethod}</span>
          {view === "benthos" && <span>{t.seaCatchNote}</span>}
          {view === "fish" && <span>{t.seaFishNote}</span>}
          {t.seaNameNote && <span>{t.seaNameNote}</span>}
          <a href="https://www.data.go.kr/data/15110776/fileData.do" target="_blank" rel="noreferrer" className="underline">
            {t.seaSource}
          </a>
          <a href="https://www.data.go.kr/data/15059417/openapi.do" target="_blank" rel="noreferrer" className="underline">
            {t.seaFishSource}
          </a>
        </div>
      </div>
    </section>
  );
}
