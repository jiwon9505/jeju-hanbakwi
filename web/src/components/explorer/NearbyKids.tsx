// 고른 해안 명소에서 가장 가까운 어린이 갈 곳 한 곳 — 동선 짜기용. (해안끼리 겹치지 않게 배정)
import { Landmark, PawPrint, ScrollText, Trees } from "lucide-react";
import { ANIMAL_TEXT, distanceLabel, KID_KIND_TEXT, KID_PLACES, NEARBY } from "@/lib/explorer-nearby";
import type { UiText } from "@/lib/explorer-i18n";
import type { Lang } from "@/lib/explorer-types";

const KIND_ICON = { museum: Landmark, play: Trees, history: ScrollText } as const;

export function NearbyKids({ spotKo, lang, t }: { spotKo: string; lang: Lang; t: UiText }) {
  const near = NEARBY[spotKo];
  if (!near) return null;
  const p = KID_PLACES[near.id];
  const Icon = p.animal ? PawPrint : KIND_ICON[p.kind];
  return (
    <div className="rounded-2xl border-2 border-kid-ink bg-kid-yellow-light p-3.5">
      <div className="font-display text-lg">{t.nearbyTitle}</div>
      <div className="mt-2.5 flex gap-3 rounded-xl border-2 border-kid-ink bg-white p-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-kid-ink text-white">
          <Icon size={20} aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="block text-lg leading-snug">
            {p.name[lang]}
            {lang !== "ko" && <span lang="ko" className="ml-1.5 text-[17px] text-kid-ink/70">{p.name.ko}</span>}
            {p.animal && (
              <span className="ml-2 inline-flex items-center gap-1 rounded-pill bg-kid-mint px-2 py-0.5 align-middle text-xs">
                <PawPrint size={12} aria-hidden="true" />
                {ANIMAL_TEXT[lang]}
              </span>
            )}
          </span>
          <span className="block text-[17px] text-kid-ink/70">
            {KID_KIND_TEXT[p.kind][lang]} · {p.area[lang]} · {distanceLabel(near.km, lang)}
          </span>
          <span className="mt-1 block text-[19px] leading-snug">{p.desc[lang]}</span>
        </span>
      </div>
      <p className="mt-2 text-[17px] text-kid-ink/70">{t.nearbyNote}</p>
    </div>
  );
}
