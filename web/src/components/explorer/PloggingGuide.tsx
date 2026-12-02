// 쓰레기 줍기 게임 아래 — "진짜 바닷가에서 해 봐요" 어린이 플로깅(걷기 + 쓰레기 줍기) 안내.
// ① 가족이 걷기 좋은 모래 해변(해안 명소 자료 중 해변) ② 함께하는 방법(확인한 공식 · 단체 누리집만) ③ 안전 약속.
// 일정 · 모집은 자주 바뀌어서 이 페이지에 적지 않고 링크로만 안내합니다(지어내지 않음).
import { ExternalLink } from "lucide-react";
import { PLOGGING_LINKS, REGION_ORDER, SPOTS } from "@/lib/explorer-data";
import { REGION_TEXT, type UiText } from "@/lib/explorer-i18n";
import type { Lang } from "@/lib/explorer-types";

export function PloggingGuide({ lang, t }: { lang: Lang; t: UiText }) {
  const beaches = REGION_ORDER.flatMap((r) => SPOTS[r].filter((s) => s.kind === "beach").map((s) => ({ region: r, spot: s })));
  const rules = [t.plogRule1, t.plogRule2, t.plogRule3, t.plogRule4, t.plogRule5];

  return (
    <div className="mx-auto mt-8 max-w-[900px] rounded-card border-[2.5px] border-kid-ink bg-white p-5 shadow-pop-lg sm:p-6">
      <h3 className="font-display text-[clamp(22px,3vw,30px)] leading-tight">
        <span aria-hidden="true">👟🧤 </span>
        {t.plogTitle}
      </h3>
      <p className="mt-2 text-[16px] leading-relaxed text-kid-ink/80">{t.plogLead}</p>

      {/* ① 가족이 걷기 좋은 모래 해변 */}
      <h4 className="mt-5 font-display text-xl">① {t.plogWhere}</h4>
      <ul className="mt-2 flex flex-wrap gap-2">
        {beaches.map(({ region, spot }) => (
          <li key={spot.name.ko} className="rounded-pill border-2 border-kid-ink bg-kid-sky px-3 py-1 text-[15px]">
            <span lang={lang === "ko" ? "ko" : undefined}>{spot.name[lang]}</span>
            <span className="ml-1 text-[13px] text-kid-ink/60">· {REGION_TEXT[region][lang][0]}</span>
          </li>
        ))}
      </ul>
      <a href="#coast" className="mt-2 inline-block text-[15px] underline">
        {t.plogMap}
      </a>

      {/* ② 함께하는 방법 */}
      <h4 className="mt-5 font-display text-xl">② {t.plogJoin}</h4>
      <div className="mt-2 grid gap-2 sm:grid-cols-3">
        {PLOGGING_LINKS.map((link) => (
          <a
            key={link.id}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col gap-1 rounded-[14px] border-2 border-kid-ink bg-kid-mint-light px-3.5 py-3 no-underline shadow-pop"
          >
            <span className="flex items-center gap-1.5 text-lg">
              {t[link.title]}
              <ExternalLink size={15} aria-hidden="true" />
            </span>
            <span className="text-[14px] text-kid-ink/70">{t[link.desc]}</span>
          </a>
        ))}
      </div>

      {/* ③ 안전 약속 */}
      <h4 className="mt-5 font-display text-xl">③ {t.plogSafe}</h4>
      <ul className="mt-2 flex flex-col gap-1.5 text-[16px]">
        {rules.map((r) => (
          <li key={r} className="flex gap-2">
            <span aria-hidden="true">✅</span>
            <span>{r}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
