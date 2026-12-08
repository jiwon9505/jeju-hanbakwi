// 쓰레기 줍기 게임 아래 — "진짜 바닷가에서 해 봐요" 어린이 플로깅(걷기 + 쓰레기 줍기) 안내.
// ① 가족이 걷기 좋은 모래 해변(해안 명소 자료 중 해변) ② 함께하는 방법(확인한 공식 · 단체 누리집만)
// ③ 미션 체크리스트: 쓰레기 · 안전 약속에 참고자료(트윈쉽스 R1) 3.7 돌고래 관찰 주의 · 구명조끼 · 119 를 이어 붙였어요.
"use client";

// 일정 · 모집은 자주 바뀌어서 이 페이지에 적지 않고 링크로만 안내합니다(지어내지 않음).
import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { UpcycleBackdrop } from "./UpcycleBackdrop";
import { checklistProgress } from "@/lib/beach-game";
import { checklistSound, playChime, playClap, SPARKLE } from "@/lib/chime";
import { PLOGGING_LINKS, REF_LINKS, REGION_ORDER, SPOTS } from "@/lib/explorer-data";
import { REGION_TEXT, type UiText } from "@/lib/explorer-i18n";
import type { Lang } from "@/lib/explorer-types";

export function PloggingGuide({ lang, t }: { lang: Lang; t: UiText }) {
  const beaches = REGION_ORDER.flatMap((r) => SPOTS[r].filter((s) => s.kind === "beach").map((s) => ({ region: r, spot: s })));
  const rules = [t.plogRule1, t.plogRule2, t.plogRule3, t.plogRule4, t.plogRule5, t.plogRule6, t.plogRule7];
  const [checked, setChecked] = useState<boolean[]>(() => rules.map(() => false));
  const progress = checklistProgress(t.plogProgress, checked);

  // 소리는 누르는 순간(이벤트) 안에서 내야 브라우저가 허락해요. 끌 때는 조용히.
  function toggle(i: number) {
    const next = checked.map((v, j) => (j === i ? !v : v));
    const sound = checklistSound(checked, next);
    if (sound === "tick") playChime(SPARKLE, 0.14);
    if (sound === "done") {
      playClap();
      playChime();
    }
    setChecked(next);
  }

  return (
    <div className="relative isolate mx-auto mt-8 max-w-[900px] overflow-hidden rounded-card border-[2.5px] border-kid-ink bg-white p-5 shadow-pop-lg sm:p-6">
      <UpcycleBackdrop />
      <h3 className="font-display text-[clamp(22px,3vw,30px)] leading-tight">
        <span aria-hidden="true">👟🧤 </span>
        {t.plogTitle}
      </h3>
      <p className="mt-2 text-[20px] leading-relaxed text-kid-ink/80">{t.plogLead}</p>

      {/* ① 가족이 걷기 좋은 모래 해변 */}
      <h4 className="mt-5 font-display text-xl">① {t.plogWhere}</h4>
      <ul className="mt-2 flex flex-wrap gap-2">
        {beaches.map(({ region, spot }) => (
          <li key={spot.name.ko} className="rounded-pill border-2 border-kid-ink bg-kid-sky px-3 py-1 text-[19px]">
            <span lang={lang === "ko" ? "ko" : undefined}>{spot.name[lang]}</span>
            <span className="ml-1 text-[17px] text-kid-ink/60">· {REGION_TEXT[region][lang][0]}</span>
          </li>
        ))}
      </ul>
      <a href="#coast" className="mt-2 inline-block text-[19px] underline">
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
            {/* 글을 span 으로 감싸 min-w-0 을 줘야 칸이 좁을 때(일본어 긴 이름) 넘치지 않고 줄을 바꿉니다 */}
            <span className="flex items-center gap-1.5 text-lg">
              <span className="min-w-0">{t[link.title]}</span>
              <ExternalLink size={15} aria-hidden="true" className="shrink-0" />
            </span>
            <span className="text-[18px] text-kid-ink/70">{t[link.desc]}</span>
          </a>
        ))}
      </div>

      {/* ③ 미션 체크리스트 — 누르면 체크, 다 체크하면 미션 완료 */}
      <h4 className="mt-5 font-display text-xl">③ {t.plogSafe}</h4>
      <p className="mt-1 text-[18px] text-kid-ink/70">{t.plogCheckHint}</p>
      <ul className="mt-2 flex flex-col gap-1.5 text-[20px]">
        {rules.map((r, i) => (
          <li key={r}>
            <label className="flex min-h-11 cursor-pointer items-start gap-2.5 rounded-[12px] px-2 py-1.5 hover:bg-kid-sky/60">
              <input
                type="checkbox"
                checked={checked[i]}
                onChange={() => toggle(i)}
                className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-kid-orange)]"
              />
              <span className={checked[i] ? "text-kid-ink/60 line-through" : ""}>{r}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
        <span role="status" className={`rounded-pill border-2 border-kid-ink px-3 py-1 text-[19px] ${progress.done ? "bg-kid-lime-light" : "bg-white"}`}>
          {progress.done ? t.plogAllDone : progress.text}
        </span>
        {[
          [REF_LINKS.dolphinLaw, t.plogLinkDolphin],
          [REF_LINKS.seaWeather, t.plogLinkSea],
        ].map(([href, label]) => (
          <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-8 items-center gap-1 text-sm underline underline-offset-2">
            {label}
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        ))}
      </div>
      <p className="mt-4 text-xs leading-relaxed text-kid-ink/60">♻️ {t.plogUpcycle}</p>
    </div>
  );
}
