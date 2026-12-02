"use client";

// 마무리 Tip — 제주 바다 음식 메뉴를 누르면, 그 음식을 아이와 먹기 좋은 식당과 네이버 지도 바로가기가 나와요.
// 식당은 아이 편의가 확인된 곳만(explorer-data.ts 의 KID_FOOD_PLACES). 고르는 계산은 lib/kid-food.ts.
import { useState } from "react";
import { ExternalLink, MapPin } from "lucide-react";
import { KID_FOOD_PLACES, SEA_FOODS } from "@/lib/explorer-data";
import type { UiText } from "@/lib/explorer-i18n";
import type { Lang } from "@/lib/explorer-types";
import { naverMapUrl, placesFor } from "@/lib/kid-food";
import { SeafoodPic } from "./SeafoodPic";

export function KidFoodTip({ lang, t }: { lang: Lang; t: UiText }) {
  const [dish, setDish] = useState(SEA_FOODS[0].name);
  const food = SEA_FOODS.find((f) => f.name === dish) ?? SEA_FOODS[0];
  const places = placesFor(food.name, KID_FOOD_PLACES);

  return (
    <div className="mx-auto mt-6 max-w-[900px] rounded-card border-[2.5px] border-kid-ink bg-kid-yellow-light p-5 shadow-pop-lg sm:p-6">
      <h3 className="font-display text-[clamp(22px,3vw,30px)] leading-tight">
        <span aria-hidden="true">💡🍲 </span>
        {t.foodTitle}
      </h3>
      <p className="mt-2 text-[16px] text-kid-ink/80">{t.foodLead}</p>

      {/* 메뉴 고르기 — 누르면 아래 내용만 바뀌어요(화면이 위아래로 움직이지 않게 바로 아래에) */}
      <div role="group" aria-label={t.foodTitle} className="mt-4 flex flex-wrap gap-2">
        {SEA_FOODS.map((f) => {
          const on = f.name === food.name;
          return (
            <button
              key={f.name}
              type="button"
              lang="ko"
              aria-pressed={on}
              onClick={() => setDish(f.name)}
              className={`flex items-center gap-1.5 rounded-pill border-2 border-kid-ink py-1 pl-1.5 pr-3.5 font-display text-lg ${on ? "bg-kid-orange text-white shadow-pop" : "bg-white"}`}
            >
              <SeafoodPic pic={f.pic} className="h-8 w-8 shrink-0 rounded-full bg-white" />
              {f.name}
            </button>
          );
        })}
      </div>

      <div aria-live="polite" className="mt-4 rounded-[14px] border-2 border-kid-ink bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <SeafoodPic pic={food.pic} className="h-14 w-14 shrink-0" />
          <span lang="ko" className="font-display text-2xl">{food.name}</span>
          {food.seven && <span className="rounded-pill bg-kid-orange px-2 py-0.5 text-[12px] text-white">{t.foodSeven}</span>}
        </div>
        <p className="mt-1 text-[15px] leading-snug text-kid-ink/80">{food.note[lang]}</p>

        <h4 className="mt-4 font-display text-lg">
          <span aria-hidden="true">👨‍👩‍👧 </span>
          {t.foodPlaces}
        </h4>
        <ul className="mt-2 flex flex-col gap-2">
          {/* 식당 한 줄 = 네이버 지도 바로가기 하나. 이름과 동네만 짧게 */}
          {places.map((p) => (
            <li key={p.name}>
              <a
                href={naverMapUrl(p.query)}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-12 items-center gap-2.5 rounded-[12px] border-2 border-kid-ink bg-kid-sky px-3 py-2 no-underline shadow-pop active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
              >
                <MapPin size={18} aria-hidden="true" className="shrink-0" />
                <span className="min-w-0 grow">
                  <span lang="ko" className="keep-ko text-lg">{p.name}</span>
                  {/* 휴대폰에선 이름 아래 줄에, 넓은 화면에선 이름 옆에 */}
                  <span className="block text-[14px] text-kid-ink/70 sm:ml-2 sm:inline">{p.area[lang]}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1 rounded-pill bg-kid-mint px-2 py-1 text-[13px]">
                  {/* 휴대폰에선 아이콘만 보여 동네 이름이 접히지 않게(읽어 주기는 그대로) */}
                  <span className="sr-only sm:not-sr-only">{t.foodNaver}</span>
                  <ExternalLink size={14} aria-hidden="true" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-3 text-[14px] leading-snug">🌶️ {t.foodSpicy}</p>
      <p className="mt-2 text-[13px] text-kid-ink/60">{t.foodNote}</p>
    </div>
  );
}
