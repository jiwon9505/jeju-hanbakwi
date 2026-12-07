"use client";

// 관리자 "AI에게 시키기" 패널.
// 자연어로 추가 · 문구 정리 · 숨김을 입력하면 Gemini 가 초안을 만들고, 관리자가 눈으로 확인한 뒤 [적용]을 누릅니다.
import { useState } from "react";
import { Check, KeyRound, Sparkles } from "lucide-react";
import { btnOutline, btnPrimary, btnSmall, chip } from "@/components/ui";
import { useAdminAi } from "@/hooks/useAdminAi";
import {
  ADMIN_AI_EXAMPLES,
  formatPayloadEntries,
  OP_LABELS,
  TARGET_LABELS,
  type AdminAiTarget,
} from "@/lib/adminAi";
import { StatusBadge } from "./StatusBadge";

const TARGET_OPTIONS: { label: string; value: AdminAiTarget }[] = [
  { label: "자동", value: "auto" },
  { label: "해안 명소", value: "coast" },
  { label: "일반 관광지", value: "spot" },
];

export function AdminAiPanel({ token, onApplied }: { token: string; onApplied: () => void }) {
  const ai = useAdminAi(token, onApplied);
  const [showKeyBox, setShowKeyBox] = useState(false);

  const pendingCount = ai.plan ? ai.plan.actions.filter((_, idx) => !ai.applied[idx]).length : 0;

  return (
    <section
      aria-label="AI 관리자 비서"
      className="space-y-4 rounded-card border border-line bg-surface p-4 shadow-sm sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-0.5">
          <h2 className="flex items-center gap-1.5 text-base font-bold text-ink">
            <Sparkles size={18} className="text-primary" aria-hidden="true" />
            AI에게 시키기 (Gemini)
          </h2>
          <p className="text-xs text-muted">
            직접 칸을 채우지 않고 말로 시키면 초안을 먼저 보여 줍니다. 확인 후 [적용]을 눌러 반영하세요.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowKeyBox((v) => !v)}
          className={`${btnSmall} gap-1`}
        >
          <KeyRound size={13} aria-hidden="true" />
          {ai.geminiKey ? "Gemini 키 설정됨" : "Gemini 키 입력(선택)"}
        </button>
      </div>

      {showKeyBox && (
        <div className="space-y-2 rounded-xl border border-line bg-sand p-3 text-xs">
          <p className="text-muted">
            서버에 <code className="font-mono">GEMINI_API_KEY</code> 가 비어 있을 때 내 키를 넣어 바로 쓸 수 있어요.
            브라우저 세션에만 잠시 보관되며 서버 DB 나 로그에 저장되지 않습니다.
          </p>
          <div className="flex flex-wrap gap-2">
            <input
              type="password"
              value={ai.geminiKey}
              onChange={(e) => ai.setGeminiKey(e.target.value)}
              placeholder="AIza... (비우면 서버 키 사용)"
              aria-label="Gemini API 키"
              className="min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 py-1.5 text-sm text-ink outline-none focus:border-primary"
            />
            {ai.geminiKey && (
              <button type="button" onClick={() => ai.setGeminiKey("")} className={btnSmall}>
                키 지우기
              </button>
            )}
          </div>
        </div>
      )}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          ai.runPlan();
        }}
        className="space-y-3"
      >
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="AI 작업 대상">
          <span className="text-xs font-semibold text-muted">대상</span>
          {TARGET_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              aria-pressed={ai.target === opt.value}
              onClick={() => ai.setTarget(opt.value)}
              className={chip(ai.target === opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <textarea
          rows={2}
          maxLength={500}
          value={ai.instruction}
          onChange={(e) => ai.setInstruction(e.target.value)}
          placeholder="예: '김녕해수욕장' 동쪽 해변 새로 추가해 줘 / 우도 해안 명소 임시 숨김 처리해 줘"
          aria-label="AI에게 시킬 관리자 명령"
          className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink outline-none focus:border-primary"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {ADMIN_AI_EXAMPLES.map((example, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => ai.setInstruction(example)}
                className="rounded-pill border border-line bg-sand px-2.5 py-1 text-xs text-muted hover:border-primary hover:text-ink"
              >
                예시 {idx + 1}
              </button>
            ))}
          </div>

          <button type="submit" disabled={ai.planning} className={`${btnPrimary} gap-1.5`}>
            <Sparkles size={15} aria-hidden="true" />
            {ai.planning ? "초안 만드는 중..." : "AI 초안 만들기"}
          </button>
        </div>
      </form>

      {ai.error && (
        <p
          role="alert"
          className="rounded-xl border border-primary/40 bg-kid-coral-light px-3.5 py-2.5 text-sm font-semibold text-primary-dark"
        >
          {ai.error}
        </p>
      )}

      {ai.plan && (
        <div className="space-y-3 rounded-xl border border-line bg-sand p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge warn={ai.plan.source === "rule"}>
                {ai.plan.source === "ai" ? "Gemini AI 초안" : "규칙 초안"}
              </StatusBadge>
              <p className="text-sm font-semibold text-ink">{ai.plan.summary}</p>
            </div>
            <button type="button" onClick={ai.clearPlan} className="text-xs text-muted underline hover:text-ink">
              닫기
            </button>
          </div>

          {ai.plan.actions.length > 0 && (
            <div className="space-y-2.5">
              {ai.plan.actions.map((action, idx) => {
                const isDone = Boolean(ai.applied[idx]);
                const isBusy = ai.applyingIndex === idx;
                const entries = formatPayloadEntries(action.payload);
                return (
                  <div
                    key={`${action.target}-${action.op}-${action.spot_id ?? idx}`}
                    className="space-y-2 rounded-xl border border-line bg-surface p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 text-sm font-bold text-ink">
                        <StatusBadge warn={action.op === "hide"}>{OP_LABELS[action.op]}</StatusBadge>
                        <span className="rounded-pill bg-sand px-2 py-0.5 text-xs font-semibold text-muted">
                          {TARGET_LABELS[action.target]}
                        </span>
                        <span>{action.label}</span>
                      </div>

                      {isDone ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-secondary">
                          <Check size={14} aria-hidden="true" />
                          반영 완료
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={ai.applyingIndex !== null}
                          onClick={() => ai.applyOne(idx)}
                          className={btnSmall}
                        >
                          {isBusy ? "반영 중..." : "적용"}
                        </button>
                      )}
                    </div>

                    {action.reason && <p className="text-xs text-muted">{action.reason}</p>}

                    {entries.length > 0 && (
                      <dl className="grid grid-cols-1 gap-1 rounded-lg bg-sand px-3 py-2 text-xs sm:grid-cols-2">
                        {entries.map((entry) => (
                          <div key={entry.label} className="flex gap-1.5">
                            <dt className="shrink-0 font-semibold text-muted">{entry.label}:</dt>
                            <dd className="min-w-0 break-words text-ink">{entry.value}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                  </div>
                );
              })}

              {pendingCount > 1 && (
                <div className="flex justify-end gap-2 pt-1">
                  <button type="button" onClick={ai.clearPlan} className={btnOutline}>
                    취소
                  </button>
                  <button
                    type="button"
                    disabled={ai.applyingIndex !== null}
                    onClick={ai.applyAll}
                    className={btnPrimary}
                  >
                    {ai.applyingIndex !== null ? "반영 중..." : `${pendingCount}건 전체 적용`}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
