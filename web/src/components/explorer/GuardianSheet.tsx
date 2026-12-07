"use client";

// 보호자 한눈 보기 — 머리말 오른쪽 위 [보호자] 단추와, 누르면 뜨는 한 장짜리 창.
// 열 때마다 /sea-conditions 를 새로 불러요(서버가 30분 저장하므로 부담이 적어요). 실패하면 넷 다 '정보 없음 — 공식 안내 확인'.
// 오늘 일정은 플래너(P2-2)가 합쳐진 뒤에 더합니다.
import { useEffect, useRef, useState } from "react";
import { ExternalLink, Phone, ShieldCheck, X } from "lucide-react";
import { useSeaConditions } from "@/hooks/useSeaConditions";
import { REGION_TEXT, UI_TEXT } from "@/lib/explorer-i18n";
import type { Lang } from "@/lib/explorer-types";
import { GUARDIAN_LINKS, GUARDIAN_TEXT, guardianContacts, guardianLevelLabel, guardianRules, guardianSignals } from "@/lib/guardian";
import { fetchedLabel, LEVEL_DOT, linkLabel, SIGNAL_TEXT } from "@/lib/sea-signal";

export function GuardianButton({ lang, className = "" }: { lang: Lang; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className={`min-h-12 shrink-0 items-center gap-1.5 rounded-pill border-2 border-kid-ink bg-kid-mint-light px-3.5 text-base ${className || "flex"}`}
      >
        <ShieldCheck size={20} aria-hidden="true" />
        {GUARDIAN_TEXT[lang].button}
      </button>
      {open && <GuardianSheet lang={lang} onClose={() => setOpen(false)} />}
    </>
  );
}

function GuardianSheet({ lang, onClose }: { lang: Lang; onClose: () => void }) {
  const g = GUARDIAN_TEXT[lang];
  const t = UI_TEXT[lang];
  const sea = useSeaConditions();
  const closeRef = useRef<HTMLButtonElement>(null);
  const at = fetchedLabel(sea.data?.fetched_at ?? null, lang);

  // 열리면 닫기 단추에 초점, Esc 로 닫기, 뒤 화면은 스크롤되지 않게
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  const h3 = "font-display text-xl";
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="guardian-title" className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 p-2 sm:items-center" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="flex max-h-[calc(100dvh-1rem)] w-full max-w-[520px] flex-col overflow-hidden rounded-card border-[2.5px] border-kid-ink bg-white shadow-pop-lg">
        <div className="flex items-center justify-between gap-2 border-b-[2.5px] border-kid-ink bg-kid-mint-light px-4 py-2">
          <h2 id="guardian-title" className="font-display text-2xl">
            {g.title}
          </h2>
          <button ref={closeRef} type="button" onClick={onClose} aria-label={g.close} className="flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-kid-ink bg-white">
            <X size={22} aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col gap-5 overflow-y-auto p-4 text-base leading-relaxed">
          <p className="text-kid-ink/80">{g.lead}</p>

          {/* ① 네 권역 신호등 */}
          <section aria-labelledby="guardian-sea">
            <h3 id="guardian-sea" className={h3}>
              {g.signals}
            </h3>
            {sea.status === "loading" ? (
              <p role="status" className="mt-2 text-kid-ink/70">
                {SIGNAL_TEXT[lang].loading}
              </p>
            ) : (
              <ul role="status" className="mt-2 grid grid-cols-2 gap-2">
                {guardianSignals(sea.data).map((s) => (
                  <li key={s.region} className="flex items-center gap-2 rounded-[14px] border-2 border-kid-ink px-3 py-2">
                    <span aria-hidden className={`inline-block size-5 shrink-0 rounded-full border-2 border-kid-ink ${LEVEL_DOT[s.level]}`} />
                    <span className="min-w-0">
                      <span className="block text-base text-kid-ink/70">{REGION_TEXT[s.region][lang][0]}</span>
                      <span className="block leading-snug">{guardianLevelLabel(s.level, lang)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-1.5 text-base text-kid-ink/70">
              {SIGNAL_TEXT[lang].note}
              {at && ` · ${at}`}
            </p>
          </section>

          {/* ② 꼭 지킬 안전수칙 5개 (기존 문구) */}
          <section aria-labelledby="guardian-rules">
            <h3 id="guardian-rules" className={h3}>
              {g.rules}
            </h3>
            <ol className="mt-2 flex list-decimal flex-col gap-1.5 pl-6">
              {guardianRules(t).map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ol>
          </section>

          {/* ③ 긴급 전화 */}
          <section aria-labelledby="guardian-call">
            <h3 id="guardian-call" className={h3}>
              {g.call}
            </h3>
            <ul className="mt-2 flex flex-col gap-2">
              {guardianContacts(lang).map((c) => (
                <li key={c.number}>
                  <a href={`tel:${c.tel}`} className={`flex min-h-12 items-center gap-3 rounded-[14px] border-2 border-kid-ink px-3 no-underline ${c.urgent ? "bg-kid-coral-light" : "bg-kid-sky"}`}>
                    <Phone size={18} aria-hidden="true" />
                    <span className="font-display text-xl">{c.number}</span>
                    <span className="min-w-0 text-base">{c.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>

          {/* ④ 공식 링크 */}
          <section aria-labelledby="guardian-links">
            <h3 id="guardian-links" className={h3}>
              {g.links}
            </h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {GUARDIAN_LINKS.map((l) => (
                <a key={l.key} href={l.url} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center gap-1.5 rounded-pill border-2 border-kid-ink bg-kid-sky px-4">
                  {linkLabel(l.key, lang)}
                  <ExternalLink aria-hidden className="size-4" />
                </a>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
