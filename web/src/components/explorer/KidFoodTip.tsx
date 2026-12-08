"use client";

// 마무리 Tip — 죽 · 구이 · 국·탕 · 면 중에 고르면, 그 갈래의 제주 바다 음식과 아이와 먹기 좋은 식당(네이버 지도 바로가기)이 나와요.
// 맨 끝 '🎁 어린이 혜택'을 누르면 어린이 무료 메뉴 · 놀이방 · 뷔페 할인처럼 혜택이 확인된 식당과 호텔 · 리조트 뷔페가 나와요.
// 식당은 근거가 확인된 곳만(explorer-data.ts 의 KID_FOOD_PLACES · KID_BENEFIT_PLACES). 고르는 계산은 lib/kid-food.ts.
import { useState } from "react";
import { ExternalLink, MapPin } from "lucide-react";
import { BENEFIT_GROUPS, FOOD_KINDS, KID_BENEFIT_PLACES, KID_FOOD_PLACES, SEA_FOOD_NAMES, SEA_FOODS, type FoodKind } from "@/lib/explorer-data";
import { FOOD_KIND_TEXT, type UiText } from "@/lib/explorer-i18n";
import type { Lang, Localized } from "@/lib/explorer-types";
import { foodsOfKind, googleMapUrl, oldShopLabel, placesFor } from "@/lib/kid-food";
import { BadangWink } from "./BadangWink";
import { HoneyPot } from "./HoneyPot";
import { HONEY_TIP_ID } from "@/lib/explorer-intro";
import { SeafoodPic } from "./SeafoodPic";

type Pick = FoodKind | "benefit"; // 'benefit' = 어린이 혜택 칸

export function KidFoodTip({ lang, t }: { lang: Lang; t: UiText }) {
  const [pick, setPick] = useState<Pick>(FOOD_KINDS[0]);
  const chip = (on: boolean) =>
    `flex items-center gap-1.5 rounded-pill border-2 border-kid-ink py-1 pl-1.5 pr-3.5 font-display text-lg ${on ? "bg-kid-orange text-white shadow-pop" : "bg-white"}`;
  const tabs: { key: Pick; icon: string; label: string }[] = [
    ...FOOD_KINDS.map((k) => ({ key: k, icon: FOOD_KIND_TEXT[k].icon, label: FOOD_KIND_TEXT[k].name[lang] })),
    { key: "benefit", icon: "🎁", label: t.foodBenefit },
  ];

  return (
    // id: 화면 어디서나 떠 있는 '허니-팁' 단추(HoneyTipFab)가 이리로 데려와요
    <div id={HONEY_TIP_ID} className="mx-auto mt-6 max-w-[900px] scroll-mt-4 rounded-card border-[2.5px] border-kid-ink bg-kid-yellow-light p-3.5 shadow-pop-lg sm:p-6">
      {/* 꿀단지 스티커 + 바당이의 허니팁 + 윙크하는 바당이 */}
      <h3 className="flex items-center gap-2 font-display text-[clamp(24px,3.4vw,34px)] leading-tight">
        <HoneyPot className="honey-sticker h-12 w-12 shrink-0" />
        {t.foodHoney}
        {/* 윙크하는 바당이 */}
        <BadangWink className="badang-wink h-12 w-12 shrink-0" />
      </h3>
      <p className="mt-1 keep-ko font-display text-[clamp(18px,2.4vw,22px)] leading-snug">{t.foodTitle}</p>
      <p className="mt-2 text-[18px] text-kid-ink/80">{t.foodLead}</p>
      {/* 식당 링크는 외국인도 아는 구글 지도로 — 한국에선 네이버 지도가 더 정확하다는 것만 괄호로 알려요 */}
      <p className="mt-1 text-[16px] text-kid-ink/70">{t.foodNaverTip}</p>

      {/* 갈래 고르기 — 누르면 바로 아래 내용만 바뀌어요(화면이 위아래로 움직이지 않게) */}
      <div role="group" aria-label={t.foodTitle} className="mt-4 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button key={tab.key} type="button" aria-pressed={pick === tab.key} onClick={() => setPick(tab.key)} className={chip(pick === tab.key)}>
            <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-xl">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      <div aria-live="polite" className="mt-4 flex flex-col gap-3">
        {pick === "benefit" ? (
          <div className="rounded-[14px] border-2 border-kid-ink bg-white p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="text-4xl">🎁</span>
              <span className="font-display text-2xl">{t.foodBenefit}</span>
            </div>
            <p className="mt-1 text-[17px] leading-snug text-kid-ink/80">{t.foodBenefitLead}</p>
            {BENEFIT_GROUPS.map((g) => (
              <PlaceList
                key={g}
                title={g === "buffet" ? `🏨 ${t.foodGroupBuffet}` : `🍽️ ${t.foodGroupRestaurant}`}
                places={KID_BENEFIT_PLACES.filter((p) => p.group === g)}
                lang={lang}
                t={t}
              />
            ))}
          </div>
        ) : (
          foodsOfKind(pick, SEA_FOODS).map((food) => (
            <div key={food.name} className="rounded-[14px] border-2 border-kid-ink bg-white p-3 sm:p-4">
              <div className="flex flex-wrap items-center gap-2">
                <SeafoodPic pic={food.pic} className="h-14 w-14 shrink-0" />
                <span lang="ko" className="font-display text-2xl">{food.name}</span>
                {lang !== "ko" && SEA_FOOD_NAMES[food.name] && <span className="text-[17px] text-kid-ink/75">{SEA_FOOD_NAMES[food.name][lang]}</span>}
                {food.seven && <span className="rounded-pill bg-kid-orange px-2 py-0.5 text-[14px] text-white">{t.foodSeven}</span>}
              </div>
              <p className="mt-1 text-[17px] leading-snug text-kid-ink/80">{food.note[lang]}</p>
              <PlaceList title={`👨‍👩‍👧 ${t.foodPlaces}`} places={placesFor(food.name, KID_FOOD_PLACES)} lang={lang} t={t} />
            </div>
          ))
        )}
      </div>

      <p className="mt-3 text-[16px] leading-snug">🌶️ {t.foodSpicy}</p>
      <p className="mt-2 text-[15px] text-kid-ink/60">{t.foodNote}</p>
    </div>
  );
}

type Place = { name: string; query: string; area: Localized; benefit?: Localized; note?: Localized; since?: number };

/** 식당 한 줄 = 네이버 지도 바로가기 하나. 이름 · 동네(혜택 칸에서는 혜택 한 줄)만 짧게 */
function PlaceList({ title, places, lang, t }: { title: string; places: Place[]; lang: Lang; t: UiText }) {
  return (
    <>
      <h4 className="mt-4 font-display text-lg">{title}</h4>
      <ul className="mt-2 flex flex-col gap-2">
        {places.map((p) => (
          <li key={p.name}>
            <a
              href={googleMapUrl(p.query)}
              target="_blank"
              rel="noreferrer"
              className="flex min-h-12 items-center gap-2.5 rounded-[12px] border-2 border-kid-ink bg-kid-sky px-2.5 py-2 no-underline sm:px-3 shadow-pop active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            >
              <MapPin size={18} aria-hidden="true" className="shrink-0" />
              <span className="min-w-0 grow">
                <span lang="ko" className="keep-ko text-lg">{p.name}</span>
                {/* 노포(오래된 동네 맛집) 표시 */}
                {p.since !== undefined && (
                  <span className="ml-1.5 inline-block whitespace-nowrap rounded-pill border border-kid-ink bg-kid-coral-light px-2 py-0.5 align-middle text-[14px]">
                    🏮 {oldShopLabel(p.since, lang)}
                  </span>
                )}
                {/* 휴대폰에선 이름 아래 줄에, 넓은 화면에선 이름 옆에 */}
                <span className="block text-[16px] text-kid-ink/70 sm:ml-2 sm:inline">{p.area[lang]}</span>
                {p.benefit && <span className="mt-0.5 block text-[16px] leading-snug">🎁 {p.benefit[lang]}</span>}
                {/* 근거 한 줄 — 평점 · 후기, 확인 못 한 것은 그렇다고 */}
                {p.note && <span className="mt-0.5 block text-[15px] leading-snug text-kid-ink/75">ℹ️ {p.note[lang]}</span>}
              </span>
              <span className="flex shrink-0 items-center gap-1 rounded-pill bg-kid-mint px-2 py-1 text-[15px]">
                {/* 휴대폰에선 아이콘만 보여 동네 이름이 접히지 않게(읽어 주기는 그대로) */}
                <span className="sr-only sm:not-sr-only">{t.foodGoogle}</span>
                <ExternalLink size={14} aria-hidden="true" />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
