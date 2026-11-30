// 고른 해안 명소 근처의 어린이 체험장·박물관 1~2곳 — 동선 짜기용.
import { Landmark, Trees } from "lucide-react";
import { distanceLabel, KID_KIND_TEXT, KID_PLACES, NEARBY } from "@/lib/explorer-nearby";
import type { UiText } from "@/lib/explorer-i18n";
import type { Lang } from "@/lib/explorer-types";

export function NearbyKids({ spotKo, lang, t }: { spotKo: string; lang: Lang; t: UiText }) {
  const list = NEARBY[spotKo] ?? [];
  if (list.length === 0) return null;
  return (
    <div className="rounded-2xl border-2 border-kid-ink bg-kid-yellow-light p-3.5">
      <div className="font-display text-lg">{t.nearbyTitle}</div>
      <ul className="mt-2.5 grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-2.5">
        {list.map(({ id, km }) => {
          const p = KID_PLACES[id];
          const Icon = p.kind === "museum" ? Landmark : Trees;
          return (
            <li key={id} className="flex gap-3 rounded-xl border-2 border-kid-ink bg-white p-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-kid-ink text-white">
                <Icon size={20} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-lg leading-snug">
                  {p.name[lang]}
                  {lang !== "ko" && <span lang="ko" className="ml-1.5 text-[13px] text-kid-ink/70">{p.name.ko}</span>}
                </span>
                <span className="block text-[13px] text-kid-ink/70">
                  {KID_KIND_TEXT[p.kind][lang]} · {p.area[lang]} · {distanceLabel(km, lang)}
                </span>
                <span className="mt-1 block text-[15px] leading-snug">{p.desc[lang]}</span>
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-[13px] text-kid-ink/70">{t.nearbyNote}</p>
    </div>
  );
}
