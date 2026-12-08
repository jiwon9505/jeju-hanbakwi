"use client";

// 핵심 구성 1 — 4대 권역 해안. 권역 탭과 명소를 누르면 같은 자리에서 내용이 바뀝니다.
// 휴대폰에서는 자세히 보기가 길어 목록이 한참 아래에 있으므로, 지도 바로 아래에 번호 단추 줄을 두고
// 자세히 보기 끝에 '이전 · 다음' 단추를 둬서 위아래로 오가지 않고 명소를 넘겨 볼 수 있게 했어요.
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, MapPin, Pause, Play, ShieldCheck } from "lucide-react";
import { JejuMap } from "./JejuMap";
import { NearbyKids } from "./NearbyKids";
import { AiSpotPhoto } from "./AiSpotPhoto";
import { SpotPhoto } from "./SpotPhoto";
import { SeaSignal } from "./SeaSignal";
import { SpotInfoCard } from "./SpotInfoCard";
import { SpotMissions } from "./SpotMissions";
import { useMissions } from "@/hooks/useMissions";
import { spotIdFor } from "@/lib/missions";
import type { AgeKey } from "@/lib/age";
import { useCoastSpots } from "@/hooks/useCoastSpots";
import { useSeaConditions } from "@/hooks/useSeaConditions";
import { LEVEL_DOT, signalFor } from "@/lib/sea-signal";
import {
  aiPhotoFor,
  CLOCKWISE_REGIONS,
  googleMapsUrlFor,
  mergeCoastSpots,
  photoFor,
  referenceFor,
} from "@/lib/coast-spots";
import { COAST_REF_TEXT } from "@/lib/coast-ref-i18n";
import { imageKindFor, SPOT_INFO_TEXT, spotInfoFor } from "@/lib/spot-info";
import { clampIndex, missionLabel, spotListTitle, stepIndex, wordReading } from "@/lib/explorer";
import { AI_COAST_PHOTOS, REGION_ORDER, SPOTS } from "@/lib/explorer-data";
import { KIND_TEXT, REGION_TEXT, type UiText } from "@/lib/explorer-i18n";
import type { Lang, RegionKey, SpotKind } from "@/lib/explorer-types";

const KIND_ORDER: SpotKind[] = ["beach", "port", "sight", "island"];
const AUTO_SECONDS = 4;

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

export function CoastExplorer({ lang, t, age, onPickAge, onOpenNotebook }: { lang: Lang; t: UiText; age: AgeKey | null; onPickAge: () => void; onOpenNotebook: () => void }) {
  const [region, setRegion] = useState<RegionKey>(REGION_ORDER[0]); // 첫 탭(동쪽)부터
  const [kindFilter, setKindFilter] = useState<SpotKind | "">("");
  const [spotIndex, setSpotIndex] = useState(0);
  const [autoTour, setAutoTour] = useState(false);
  const coast = useCoastSpots(); // DB 와 연동: 숨김 · 수정 · 신규 추가까지 바로 반영
  const sea = useSeaConditions(); // 오늘의 바다 신호등(서버 → Open-Meteo)
  const missions = useMissions(age); // 고른 나이대의 탐험 미션(서버 → DB)

  const spots = useMemo(
    () => mergeCoastSpots(SPOTS, coast.spots, coast.status, region, kindFilter),
    [coast.spots, coast.status, region, kindFilter],
  );
  const selected = clampIndex(spotIndex, spots.length);
  const sel = spots[selected];
  const aiPhoto = sel ? aiPhotoFor(sel.name.ko, coast.spots, AI_COAST_PHOTOS) : null;
  const detailRef = useRef<HTMLDivElement>(null);
  const chipsRef = useRef<HTMLDivElement>(null);

  // 번호 단추 줄에서 고른 단추가 보이도록 옆으로만 밀어 줘요(페이지는 위아래로 움직이지 않게)
  useEffect(() => {
    const row = chipsRef.current;
    const chip = row?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (row && chip) row.scrollTo({ left: chip.offsetLeft - row.clientWidth / 2 + chip.clientWidth / 2, behavior: "smooth" });
  }, [selected, region, kindFilter]);

  // "자동으로 한 바퀴": 4초마다 다음 명소로 넘기고, 권역 끝에 닿으면 시계 방향(북→동→남→서) 다음 권역으로 이어 갑니다.
  useEffect(() => {
    if (!autoTour || spots.length === 0) return;
    const timer = setInterval(() => {
      if (selected + 1 < spots.length) {
        setSpotIndex(selected + 1);
      } else if (kindFilter === "") {
        const nextRegionIdx = (CLOCKWISE_REGIONS.indexOf(region) + 1) % CLOCKWISE_REGIONS.length;
        setRegion(CLOCKWISE_REGIONS[nextRegionIdx]);
        setSpotIndex(0);
      } else {
        setSpotIndex(0);
      }
    }, AUTO_SECONDS * 1000);
    return () => clearInterval(timer);
  }, [autoTour, selected, spots.length, region, kindFilter]);

  /** 명소 바꾸기. 자세히 보기의 위쪽이 화면 밖이면(휴대폰에서 아래 목록 · 다음 단추를 눌렀을 때) 그 자리로 올려 줘요 */
  function pickSpot(i: number) {
    setAutoTour(false);
    setSpotIndex(i);
    const top = detailRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0 || top > window.innerHeight * 0.6) {
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      detailRef.current?.scrollIntoView({ block: "start", behavior: smooth ? "smooth" : "auto" });
    }
  }

  function pickRegion(key: RegionKey) {
    setAutoTour(false);
    setRegion(key);
    setSpotIndex(0); // 새 권역은 첫 명소부터
  }

  function pickKind(next: SpotKind | "") {
    setAutoTour(false);
    setKindFilter(next);
    setSpotIndex(0);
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
            <p className="mt-2 max-w-[640px] text-sm text-kid-ink/60">{t.sec1Note}</p>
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
                  {/* 권역마다 신호등 점 — 색만으로 알리지 않게 글은 아래 신호등 칸에 있어요 */}
                  {sea.status !== "loading" && <span aria-hidden className={`ml-1.5 inline-block size-2.5 rounded-full border border-kid-ink align-middle ${LEVEL_DOT[signalFor(sea.data, key).level]}`} />}
                </button>
              );
            })}
          </div>
          <SeaSignal lang={lang} region={region} label={REGION_TEXT[region][lang][0]} status={sea.status} data={sea.data} />

          {/* 종류별 거르기(전체 · 해변 · 포구 · 항 · 해안 명소 · 섬) + 자동으로 한 바퀴 미리보기 */}
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t.kindFilterLabel}>
            <button
              type="button"
              aria-pressed={kindFilter === ""}
              onClick={() => pickKind("")}
              className={`min-h-10 rounded-pill border-2 border-kid-ink px-3.5 text-sm ${
                kindFilter === "" ? "bg-kid-ink text-white" : "bg-white text-kid-ink"
              }`}
            >
              {t.kindAll}
            </button>
            {KIND_ORDER.map((k) => {
              const on = kindFilter === k;
              return (
                <button
                  key={k}
                  type="button"
                  aria-pressed={on}
                  onClick={() => pickKind(on ? "" : k)}
                  className={`min-h-10 rounded-pill border-2 border-kid-ink px-3.5 text-sm ${
                    on ? `${TAB_ON[region]} shadow-pop` : "bg-white text-kid-ink"
                  }`}
                >
                  {KIND_TEXT[k][lang]}
                </button>
              );
            })}
            <button
              type="button"
              aria-pressed={autoTour}
              onClick={() => setAutoTour((on) => !on)}
              className={`ml-auto inline-flex min-h-10 items-center gap-1.5 rounded-pill border-2 border-kid-ink px-3.5 text-sm shadow-pop ${
                autoTour ? "bg-kid-orange text-white" : "bg-white text-kid-ink"
              }`}
            >
              {autoTour ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
              {autoTour ? t.autoStop : t.autoPlay}
            </button>
          </div>
        </div>

        {/* 지도와 명소 목록을 너무 양 끝으로 벌리지 않게 폭을 줄여 페이지 가운데로 모읍니다 */}
        {!sel ? (
          <div className="mx-auto mt-7 max-w-[640px] rounded-[22px] border-[2.5px] border-kid-ink bg-white p-8 text-center">
            <p className="text-lg">{t.coastEmpty}</p>
            <button
              type="button"
              onClick={() => pickKind("")}
              className="mt-4 rounded-pill border-2 border-kid-ink bg-kid-yellow px-4 py-2 text-sm shadow-pop"
            >
              {t.coastResetKind}
            </button>
          </div>
        ) : (
        <div className="mx-auto mt-7 flex max-w-[1000px] flex-wrap gap-6">
          {/* 지도 + 고른 명소 자세히 */}
          <div className="min-w-0 flex-[3_1_480px] rounded-[22px] border-[2.5px] border-kid-ink bg-white px-5 pb-5 pt-6">
            <JejuMap region={region} spots={spots} selected={selected} label={REGION_TEXT[region][lang][1]} badge={t.aiPhotoBadge} credit={`${t.mapCredit} · ${t.aiUse}`} />
            <div className="mt-2.5 flex flex-wrap justify-between gap-2 text-[19px] text-kid-ink/70">
              <span>{REGION_TEXT[region][lang][2]}</span>
              <span>{t.mapNote}</span>
            </div>

            {/* 휴대폰: 지도 바로 아래 번호 단추 줄 — 눌러도 화면이 위아래로 움직이지 않고 아래 내용만 바뀌어요 */}
            <div ref={chipsRef} role="group" aria-label={t.spotChips} className="no-scrollbar -mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1 sm:hidden">
              {spots.map((s, i) => {
                const on = i === selected;
                return (
                  <button
                    key={s.name.ko}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setSpotIndex(i)}
                    className={`flex min-h-12 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-pill border-2 border-kid-ink px-3 py-1.5 text-[19px] ${
                      on ? `${TAB_ON[region]} shadow-pop` : CARD_LIGHT[region]
                    }`}
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-kid-ink text-[17px] text-white">{i + 1}</span>
                    {s.name[lang]}
                  </button>
                );
              })}
            </div>

            <div ref={detailRef} aria-live="polite" className="mt-4 flex scroll-mt-4 flex-col gap-2.5 border-t-[2.5px] border-dashed border-kid-ink pt-4">
              {/* 번호 + 이름은 한 줄로 붙이고, 종류 · 지역은 그 옆(좁으면 아래 줄)에 */}
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <span className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-kid-ink bg-kid-orange text-lg text-white">
                  {selected + 1}
                </span>
                <h3 className="min-w-0 keep-ko font-display text-[clamp(24px,7vw,32px)] leading-tight">
                  {sel.name[lang]}
                  {/* 다른 언어에서는 소리 나는 대로 적은 이름 옆에 원래 한국어 이름을 작게 */}
                  {lang !== "ko" && <span lang="ko" className="ml-2 font-kid text-base font-normal text-kid-ink/70">{sel.name.ko}</span>}
                </h3>
                </span>
                <span className="flex items-center gap-2">
                  <span className="whitespace-nowrap rounded-pill border-2 border-kid-ink bg-white px-2.5 py-1 text-sm">{KIND_TEXT[sel.kind][lang]}</span>
                  <span className="text-[19px] text-kid-ink/70">{sel.area[lang]}</span>
                </span>
              </div>
              {/* 고른 나이대 미션을 카드 맨 위에. 명소 id 는 서버 목록에서 찾으므로 그 목록을 기다려요 */}
              <SpotMissions
                lang={lang}
                age={age}
                onPickAge={onPickAge}
                status={coast.status === "ok" ? missions.status : coast.status}
                missions={missions.items}
                spotId={spotIdFor(sel.name.ko, coast.spots)}
                level={signalFor(sea.data, region).level}
                seaLoading={sea.status === "loading"}
                region={region}
                spotName={sel.name.ko}
                onRetry={coast.status === "ok" ? missions.retry : undefined}
                onOpenNotebook={onOpenNotebook}
              />
              {/* AI 실사화 이미지가 있는 명소는 차분한 액자 카드로, 없으면 원래 사진 · 그림 */}
              {aiPhoto ? (
                <AiSpotPhoto photo={aiPhoto} alt={sel.name[lang]} t={t} />
              ) : (
                <SpotPhoto
                  status={coast.status}
                  photo={photoFor(sel.name.ko, coast.spots)}
                  alt={sel.name[lang]}
                  t={t}
                  badge={badgeText(imageKindFor(sel.name.ko, coast.spots, false), lang)}
                />
              )}
              <p className="text-lg leading-relaxed">{sel.overview[lang]}</p>
              {/* 아이와 지킬 것(DB kid_tip): 꼬마 탐험대의 핵심 안전 팁을 명소 카드마다 바로 보여 줍니다 */}
              {sel.kidTip && (
                <div className="flex items-start gap-2 rounded-xl border-2 border-kid-ink bg-kid-mint-light px-3.5 py-2.5 text-[19px] leading-snug">
                  <ShieldCheck size={18} className="mt-0.5 shrink-0 text-secondary" aria-hidden="true" />
                  <p className="min-w-0">
                    <strong className="mr-1.5">{t.kidTipLabel}:</strong>
                    <span lang="ko">{sel.kidTip}</span>
                  </p>
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <a
                  href={googleMapsUrlFor(sel.name.ko, sel.lat, sel.lng)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-pill border-2 border-kid-ink bg-white px-3.5 py-1.5 text-sm text-kid-ink no-underline shadow-pop hover:bg-kid-yellow-light"
                >
                  <MapPin size={15} className="text-kid-orange" aria-hidden="true" />
                  {t.mapOpenLabel}
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              </div>
              <SpotReferenceNote reference={referenceFor(sel.name.ko, coast.spots)} lang={lang} />
              <SpotInfoCard status={coast.status} view={spotInfoFor(sel.name.ko, coast.spots)} lang={lang} />
              {sel.word && (
                <div className="flex flex-wrap items-center gap-2.5 rounded-xl bg-kid-ink px-3.5 py-2.5 text-white">
                  <span className="text-[19px]">{t.wordHere}</span>
                  <span lang="ko" className="font-display text-[26px]">{sel.word}</span>
                  {lang !== "ko" && <span className="text-[19px]">{wordReading(sel.word, lang)}</span>}
                  <a href="#words" className="ml-auto text-sm text-white underline">{t.wordLink}</a>
                </div>
              )}
              <NearbyKids spotKo={sel.name.ko} lang={lang} t={t} />

              {/* 다 읽었으면 바로 이전 · 다음 명소로 (끝에서는 처음으로 이어져요) */}
              {spots.length > 1 && (
                <div className="mt-1 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => pickSpot(stepIndex(selected, -1, spots.length))}
                    className="flex min-h-11 items-center gap-1 rounded-pill border-2 border-kid-ink bg-white px-3.5 text-[19px] shadow-pop"
                  >
                    <ChevronLeft size={18} aria-hidden="true" />
                    {t.spotPrev}
                  </button>
                  <span className="text-[19px] text-kid-ink/70">
                    {selected + 1} / {spots.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => pickSpot(stepIndex(selected, 1, spots.length))}
                    className={`flex min-h-11 items-center gap-1 rounded-pill border-2 border-kid-ink px-3.5 text-[19px] shadow-pop ${TAB_ON[region]}`}
                  >
                    {t.spotNext}
                    <ChevronRight size={18} aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 명소 목록 */}
          <div className="flex min-w-0 flex-[2_1_340px] flex-col gap-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-display text-2xl">{spotListTitle(region, spots.length, lang)}</h3>
              <span className="text-[19px] text-kid-ink/70">{t.tapHint}</span>
            </div>
            {spots.map((s, i) => {
              const on = i === selected;
              return (
                <button
                  key={s.name.ko}
                  type="button"
                  aria-pressed={on}
                  onClick={() => pickSpot(i)}
                  className={`flex w-full items-center gap-3.5 rounded-2xl border-2 border-kid-ink px-4 py-3 text-left ${
                    on ? `${TAB_ON[region]} shadow-pop` : CARD_LIGHT[region]
                  }`}
                >
                  <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-kid-ink text-[21px] text-white">{i + 1}</span>
                  <span className="flex min-w-0 grow flex-col gap-0.5">
                    <span className="text-xl">
                      {s.name[lang]}
                      {lang !== "ko" && <span lang="ko" className="ml-1.5 text-[17px] text-kid-ink/70">{s.name.ko}</span>}
                    </span>
                    <span className="text-[19px] text-kid-ink/80">{KIND_TEXT[s.kind][lang]} · {s.area[lang]}</span>
                  </span>
                  {s.mission && (
                    <span className="max-w-[45%] rounded-pill bg-kid-ink px-2.5 py-1 text-center text-[17px] leading-tight text-white">{missionLabel(s.mission, lang)}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        )}
      </div>
    </section>
  );
}

/** 사진 위 배지 글. 종류를 모르면 null(배지 없음) */
function badgeText(kind: ReturnType<typeof imageKindFor>, lang: Lang) {
  return kind ? SPOT_INFO_TEXT[lang].image[kind] : null;
}

/** 참고자료의 주의 한 줄 + 공식 안내 단추. 자료에 없는 곳이거나 서버가 꺼져 있으면 아무것도 그리지 않아요. */
function SpotReferenceNote({ reference, lang }: { reference: ReturnType<typeof referenceFor>; lang: Lang }) {
  if (!reference) return null;
  const rt = COAST_REF_TEXT[lang];
  return (
    <div className="flex flex-wrap items-center gap-2.5 rounded-xl border-2 border-kid-ink bg-kid-yellow-light px-3.5 py-2.5">
      {reference.caution && (
        <p className="min-w-0 flex-1 basis-[220px] text-base">
          <span aria-hidden>⚠️ </span>
          <b>{rt.caution}</b>{" "}
          {/* 주의 문구는 서버 자료라 한국어뿐 — 다른 언어에서는 '한국어 안내' 라고 알리고 원문을 작게 */}
          {lang === "ko" ? reference.caution : <span className="text-kid-ink/80">({rt.koOnly}) <span lang="ko">{reference.caution}</span></span>}
        </p>
      )}
      {reference.url && (
        <a
          href={reference.url}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto shrink-0 whitespace-nowrap rounded-pill border-2 border-kid-ink bg-white px-3 py-1.5 text-sm font-bold"
        >
          {rt.official} ↗
        </a>
      )}
      <span className="w-full text-[17px] text-kid-ink/70">{rt.source}</span>
    </div>
  );
}
