"use client";

// 핵심 구성 1 — 4대 권역 해안. 권역 탭과 명소를 누르면 같은 자리에서 내용이 바뀝니다.
import { useState } from "react";
import { JejuMap } from "./JejuMap";
import { NearbyKids } from "./NearbyKids";
import { SpotPhoto } from "./SpotPhoto";
import { useCoastSpots } from "@/hooks/useCoastSpots";
import { photoFor } from "@/lib/coast-spots";
import { clampIndex, missionLabel, spotListTitle, wordReading } from "@/lib/explorer";
import { REGION_ORDER, SPOTS } from "@/lib/explorer-data";
import { KIND_TEXT, REGION_TEXT, type UiText } from "@/lib/explorer-i18n";
import type { Lang, RegionKey } from "@/lib/explorer-types";

const TAB_ON: Record<RegionKey, string> = {
  north: "bg-kid-mint",
  east: "bg-kid-yellow",
  south: "bg-kid-coral",
  west: "bg-kid-lime",
};
const CARD_LIGHT: Record<RegionKey, string> = {
  north: "bg-kid-mint-light",
  east: "bg-kid-yellow-light",
  south: "bg-kid-coral-light",
  west: "bg-kid-lime-light",
};

export function CoastExplorer({ lang, t }: { lang: Lang; t: UiText }) {
  const [region, setRegion] = useState<RegionKey>(REGION_ORDER[0]); // 첫 탭(동쪽)부터
  const [spotIndex, setSpotIndex] = useState(0);
  const coast = useCoastSpots(); // 사진·출처는 서버(DB)에서

  const spots = SPOTS[region];
  const selected = clampIndex(spotIndex, spots.length);
  const sel = spots[selected];

  function pickRegion(key: RegionKey) {
    setRegion(key);
    setSpotIndex(0); // 새 권역은 첫 명소부터
  }

  return (
    <section id="coast" className="coast-pattern scroll-mt-4 border-y-[2.5px] border-kid-ink bg-kid-sky">
      <div className="mx-auto max-w-[1200px] px-6 py-14">
        {/* 소개 글과 동 · 서 · 남 · 북 고르기를 한 덩어리로 묶어 페이지 가운데에. 글은 왼쪽 정렬 그대로 */}
        <div className="mx-auto flex w-fit max-w-full flex-col gap-5">
          <div>
            <div className="text-base text-kid-ink/70">{t.sec1Label}</div>
            <h2 className="mt-1.5 font-display text-[clamp(30px,4vw,46px)] leading-tight">{t.sec1Title}</h2>
            <p className="mt-2.5 max-w-[640px] text-lg text-kid-ink/80">{t.sec1Desc}</p>
          </div>
          {/* 휴대폰에서는 네 칸 한 줄(북쪽만 아래로 떨어지지 않게) */}
          <div role="tablist" aria-label={t.sec1Title} className="grid grid-cols-4 gap-2 sm:flex sm:flex-wrap">
            {REGION_ORDER.map((key) => {
              const on = key === region;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => pickRegion(key)}
                  className={`min-h-[52px] min-w-0 whitespace-nowrap rounded-[14px] border-[2.5px] border-kid-ink px-2 text-lg sm:min-w-[76px] sm:px-3 sm:text-xl ${
                    on ? `${TAB_ON[key]} shadow-[3px_3px_0_var(--color-kid-ink)]` : "bg-white"
                  }`}
                >
                  {REGION_TEXT[key][lang][0]}
                </button>
              );
            })}
          </div>
        </div>

        {/* 지도와 명소 목록을 너무 양 끝으로 벌리지 않게 폭을 줄여 페이지 가운데로 모읍니다 */}
        <div className="mx-auto mt-7 flex max-w-[1000px] flex-wrap gap-6">
          {/* 지도 + 고른 명소 자세히 */}
          <div className="min-w-0 flex-[3_1_480px] rounded-[22px] border-[2.5px] border-kid-ink bg-white px-5 pb-5 pt-6">
            <JejuMap region={region} spots={spots} selected={selected} label={REGION_TEXT[region][lang][1]} />
            <div className="mt-2.5 flex flex-wrap justify-between gap-2 text-[15px] text-kid-ink/70">
              <span>{REGION_TEXT[region][lang][2]}</span>
              <span>{t.mapNote}</span>
            </div>

            <div aria-live="polite" className="mt-4 flex flex-col gap-2.5 border-t-[2.5px] border-dashed border-kid-ink pt-4">
              {/* 번호 + 이름은 한 줄로 붙이고, 종류 · 지역은 그 옆(좁으면 아래 줄)에 */}
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <span className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-kid-ink bg-kid-orange text-lg text-white">
                  {selected + 1}
                </span>
                <h3 className="min-w-0 break-keep font-display text-[clamp(24px,7vw,32px)] leading-tight">
                  {sel.name[lang]}
                  {/* 다른 언어에서는 소리 나는 대로 적은 이름 옆에 원래 한국어 이름을 작게 */}
                  {lang !== "ko" && <span lang="ko" className="ml-2 font-kid text-base font-normal text-kid-ink/70">{sel.name.ko}</span>}
                </h3>
                </span>
                <span className="flex items-center gap-2">
                  <span className="whitespace-nowrap rounded-pill border-2 border-kid-ink bg-white px-2.5 py-1 text-sm">{KIND_TEXT[sel.kind][lang]}</span>
                  <span className="text-[15px] text-kid-ink/70">{sel.area[lang]}</span>
                </span>
              </div>
              <SpotPhoto status={coast.status} photo={photoFor(sel.name.ko, coast.spots)} alt={sel.name[lang]} t={t} />
              <p className="text-lg leading-relaxed">{sel.overview[lang]}</p>
              {sel.word && (
                <div className="flex flex-wrap items-center gap-2.5 rounded-xl bg-kid-ink px-3.5 py-2.5 text-white">
                  <span className="text-[15px]">{t.wordHere}</span>
                  <span lang="ko" className="font-display text-[22px]">{sel.word}</span>
                  {lang !== "ko" && <span className="text-[15px]">{wordReading(sel.word, lang)}</span>}
                  <a href="#words" className="ml-auto text-sm text-white underline">{t.wordLink}</a>
                </div>
              )}
              <NearbyKids spotKo={sel.name.ko} lang={lang} t={t} />
            </div>
          </div>

          {/* 명소 목록 */}
          <div className="flex min-w-0 flex-[2_1_340px] flex-col gap-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-display text-2xl">{spotListTitle(region, spots.length, lang)}</h3>
              <span className="text-[15px] text-kid-ink/70">{t.tapHint}</span>
            </div>
            {spots.map((s, i) => {
              const on = i === selected;
              return (
                <button
                  key={s.name.ko}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setSpotIndex(i)}
                  className={`flex w-full items-center gap-3.5 rounded-2xl border-2 border-kid-ink px-4 py-3 text-left ${
                    on ? `${TAB_ON[region]} shadow-pop` : CARD_LIGHT[region]
                  }`}
                >
                  <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-kid-ink text-[17px] text-white">{i + 1}</span>
                  <span className="flex min-w-0 grow flex-col gap-0.5">
                    <span className="text-xl">
                      {s.name[lang]}
                      {lang !== "ko" && <span lang="ko" className="ml-1.5 text-[13px] text-kid-ink/70">{s.name.ko}</span>}
                    </span>
                    <span className="text-[15px] text-kid-ink/80">{KIND_TEXT[s.kind][lang]} · {s.area[lang]}</span>
                  </span>
                  {s.mission && (
                    <span className="shrink-0 rounded-pill bg-kid-ink px-2.5 py-1 text-[13px] text-white">{missionLabel(s.mission, lang)}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
