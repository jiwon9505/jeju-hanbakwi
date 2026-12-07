"use client";

// 오늘의 바다 신호등 — 고른 권역의 파도 · 바람 · 비를 신호등 색 한 줄로 보여 줍니다.
// 불러오는 중 · 정보 없음(서버 꺼짐 포함)도 같은 자리에 보여 주고, 공식 링크를 늘 함께 둡니다.
import { ExternalLink } from "lucide-react";
import type { LoadStatus } from "@/hooks/useFetched";
import { fetchedLabel, LEVEL_DOT, linkLabel, measureLine, reasonLine, SIGNAL_TEXT, signalFor, type SeaConditions } from "@/lib/sea-signal";
import type { Lang, RegionKey } from "@/lib/explorer-types";

// 서버를 못 불러와도 공식 링크는 보여 줘야 해서, 응답과 같은 주소를 여기에도 둡니다.
const FALLBACK_LINKS = [
  { key: "sea_weather", url: "https://www.weather.go.kr/w/ocean/forecast/sea-forecast.do" },
  { key: "tide", url: "https://www.khoa.go.kr/oceangrid/khoa/intro.do" },
];

export function SeaSignal({ lang, region, label, status, data }: { lang: Lang; region: RegionKey; label: string; status: LoadStatus; data: SeaConditions | null }) {
  const t = SIGNAL_TEXT[lang];
  const c = signalFor(data, region);
  const reasons = reasonLine(c, lang);
  const at = fetchedLabel(data?.fetched_at ?? null, lang);
  const links = data?.official_links?.length ? data.official_links : FALLBACK_LINKS;

  return (
    <div role="status" aria-live="polite" className="max-w-[640px] rounded-[18px] border-[2.5px] border-kid-ink bg-white px-4 py-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="text-[15px] text-kid-ink/70">
          {t.title} · {label}
        </span>
        {status === "loading" ? (
          <span className="text-base text-kid-ink/70">{t.loading}</span>
        ) : (
          <span className="flex items-center gap-2 font-display text-xl">
            <span aria-hidden className={`inline-block size-5 rounded-full border-2 border-kid-ink ${LEVEL_DOT[c.level]}`} />
            {t.level[c.level]}
            {reasons && <span className="font-sans text-[15px] text-kid-ink/70">({reasons})</span>}
          </span>
        )}
      </div>
      {status !== "loading" && (
        <>
          <p className="mt-1.5 text-base">{t.advice[c.level]}</p>
          {c.level !== "unknown" && (
            <p className="mt-1 text-[15px] text-kid-ink/70">
              {measureLine(c, lang)}
              {at && ` · ${at}`}
            </p>
          )}
        </>
      )}
      <div className="mt-2 flex flex-wrap items-center gap-2 text-[14px]">
        {links.map((l) => (
          <a key={l.key} href={l.url} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center gap-1 rounded-pill border-2 border-kid-ink bg-kid-sky px-3">
            {linkLabel(l.key, lang)}
            <ExternalLink aria-hidden className="size-3.5" />
          </a>
        ))}
        <span className="text-kid-ink/60">
          {t.note} {data?.source && `(${data.source})`}
        </span>
      </div>
    </div>
  );
}
