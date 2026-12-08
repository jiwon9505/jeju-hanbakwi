"use client";

// 나이대 고르기 — 머리말의 작은 단추(AgeButton)와, 처음 한 번 · 단추를 누르면 뜨는 창(AgeDialog).
// 고른 값은 기기에만 저장합니다(hooks/useAge.ts). 고르지 않아도 다른 화면은 그대로 쓸 수 있어요.
import { useEffect, useRef } from "react";
import { Baby } from "lucide-react";
import { AGE_KEYS, AGE_TEXT, type AgeKey } from "@/lib/age";
import type { Lang } from "@/lib/explorer-types";

export function AgeButton({ age, lang, onClick }: { age: AgeKey | null; lang: Lang; onClick: () => void }) {
  const a = AGE_TEXT[lang];
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${a.button}: ${age ? `${a.label[age]} ${a.range[age]}` : "-"}`}
      className="flex min-h-12 min-w-0 items-center gap-1.5 rounded-pill border-2 border-kid-ink bg-kid-lime-light px-3 text-[19px]"
    >
      <Baby size={20} aria-hidden="true" className="shrink-0" />
      {/* 휴대폰 머리줄에서 영어('Change age group')처럼 자리가 모자랄 때만 두 줄로 — 글자는 줄이지 않아요 */}
      <span className="text-left leading-tight [text-wrap:balance]">{age ? a.range[age] : a.button}</span>
    </button>
  );
}

export function AgeDialog({ age, lang, onChoose, onClose }: { age: AgeKey | null; lang: Lang; onChoose: (a: AgeKey) => void; onClose: () => void }) {
  const a = AGE_TEXT[lang];
  const first = useRef<HTMLButtonElement>(null);

  // 열리면 첫 단추로 초점, Esc 로 닫기
  useEffect(() => {
    first.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="age-title" className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 p-2 sm:items-center">
      <div className="w-full max-w-[420px] overflow-hidden rounded-card border-[2.5px] border-kid-ink bg-white shadow-pop-lg">
        <h2 id="age-title" className="border-b-[2.5px] border-kid-ink bg-kid-lime-light px-4 py-3 font-display text-2xl">
          {a.dialogTitle}
        </h2>
        <div className="flex flex-col gap-2.5 p-4">
          <p className="text-base">{a.dialogLead}</p>
          {AGE_KEYS.map((k, i) => (
            <button
              key={k}
              ref={i === 0 ? first : undefined}
              type="button"
              aria-pressed={age === k}
              onClick={() => onChoose(k)}
              className={`flex min-h-14 items-center justify-between rounded-[14px] border-[2.5px] border-kid-ink px-4 text-left text-lg ${age === k ? "bg-kid-orange text-white shadow-pop" : "bg-white"}`}
            >
              <span className="font-display">{a.label[k]}</span>
              <span className="text-base">{a.range[k]}</span>
            </button>
          ))}
          <p className="text-[18px] text-kid-ink/70">{a.note}</p>
          <button type="button" onClick={onClose} className="min-h-11 self-end rounded-pill border-2 border-kid-ink bg-white px-4 text-[19px]">
            {a.later}
          </button>
        </div>
      </div>
    </div>
  );
}
