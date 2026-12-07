"use client";

// 금어기 퀴즈 — "이 친구, 언제 잡으면 안 될까?" 보기 셋 중 하나를 고르면 정답과 설명이 나와요.
// 고른 보기(수산 생물 · 물고기 · 해조류)의 친구들만 차례로 묻습니다. 자료: 서버 /closed-seasons (수산자원관리법 시행령 별표 1)
// 문제 만들기 · 날짜 계산은 lib/closed-season.ts 의 순수 함수가 맡습니다.
import { useState } from "react";
import { useClosedSeasons } from "@/hooks/useClosedSeasons";
import { updateProgress } from "@/hooks/useProgress";
import { seeFriend } from "@/lib/progress";
import { playBoing, playChime } from "@/lib/chime";
import { buildQuiz, formatPeriod, isClosedOn } from "@/lib/closed-season";
import { TAXON_TEXT, type UiText } from "@/lib/explorer-i18n";
import type { Lang } from "@/lib/explorer-types";
import type { SeaView } from "@/lib/sea-life";
import { closedSeasonName, seaName } from "@/lib/sea-names";

const MARK = ["A", "B", "C"];

export function ClosedSeasonQuiz({ view, lang, t }: { view: SeaView; lang: Lang; t: UiText }) {
  const { status, data } = useClosedSeasons();
  // 보기(view)가 바뀌면 1번 문제부터 — 문제 번호를 보기와 함께 기억해요
  const [step, setStep] = useState<{ view: SeaView; n: number; picked: number | null }>({ view, n: 0, picked: null });
  const cur = step.view === view ? step : { view, n: 0, picked: null };

  const box = "mt-6 rounded-card border-[2.5px] border-kid-ink bg-white p-4 sm:p-5";
  const title = (
    <div className="flex flex-wrap items-baseline gap-2">
      <span className="font-display text-2xl">
        <span aria-hidden="true">❓ </span>
        {t.quizTitle}
      </span>
      <span className="text-[15px] text-kid-ink/70">{t.quizSub}</span>
    </div>
  );

  if (status === "loading") {
    return (
      <div className={`${box} animate-pulse`} aria-busy="true">
        {title}
        <p className="mt-2 text-[15px]">🫧 {t.quizLoading}</p>
      </div>
    );
  }
  const quiz = data ? buildQuiz(data.items, view, cur.n) : null;
  if (status === "error" || !data || !quiz) {
    return (
      <div role="status" className={`${box} border-dashed`}>
        {title}
        <p className="mt-2 text-[15px]">{status === "error" ? `🔌 ${t.quizError}` : `🫧 ${t.quizEmpty}`}</p>
      </div>
    );
  }

  const { item, choices, answer } = quiz;
  const picked = cur.picked;
  const done = picked !== null;
  const total = data.items.filter((c) => c.group === view).length;
  const name = closedSeasonName(item.name, item.local_name, lang);
  const now = new Date(); // 데이터가 브라우저에서 온 뒤에만 그려지므로 서버 · 브라우저 날짜 차이가 없어요
  const closedNow = isClosedOn(item, now.getMonth() + 1, now.getDate());

  return (
    <div className={box}>
      {title}
      <p className="mt-3 text-lg leading-snug">
        <span className="mr-1.5 rounded-pill bg-kid-ink px-2 py-0.5 text-[13px] text-white">
          {(cur.n % total) + 1} / {total}
        </span>
        <span aria-hidden="true">{TAXON_TEXT[view].icon} </span>
        <b>{name}</b>
        {t.quizAsk}
      </p>

      <div role="group" aria-label={t.quizTitle} className="mt-3 grid gap-2 sm:grid-cols-3">
        {choices.map((c, i) => {
          const isAnswer = i === answer;
          const state = !done ? "bg-white" : isAnswer ? "bg-kid-mint" : i === picked ? "bg-kid-coral-light" : "bg-white opacity-60";
          return (
            <button
              key={`${c.start}${c.end}`}
              type="button"
              disabled={done}
              aria-pressed={i === picked}
              onClick={() => {
                setStep({ view, n: cur.n, picked: i });
                // 답한 바다 친구는 탐험 수첩 도감에 채워져요(맞든 틀리든 — 만난 것이니까)
                updateProgress((p) => seeFriend(p, item.id, closedSeasonName(item.name, item.local_name, "ko")));
                // 맞히면 딩동댕, 틀리면 띠용 (누르는 순간이라 브라우저가 소리를 허락해요)
                if (isAnswer) playChime();
                else playBoing();
              }}
              className={`flex min-h-12 items-center gap-2 rounded-[14px] border-[2.5px] border-kid-ink px-3 py-2 text-left text-[17px] ${state} ${!done ? "shadow-pop" : ""}`}
            >
              <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-kid-ink text-[13px] text-white">
                {MARK[i]}
              </span>
              {formatPeriod(c.start, c.end, lang)}
              {done && isAnswer && <span aria-hidden="true" className="ml-auto">⭕</span>}
            </button>
          );
        })}
      </div>

      {done && (
        <div aria-live="polite" className="mt-3 rounded-[14px] border-2 border-kid-ink bg-kid-yellow-light p-3 text-[16px] leading-relaxed">
          <p className="font-display text-xl">{picked === answer ? `🎉 ${t.quizRight}` : `🤔 ${t.quizWrong}`}</p>
          <p className="mt-1">
            <b>{name}</b>
            {t.quizPeriod}
            <b>{formatPeriod(item.start, item.end, lang)}</b>
            {item.scope === "jeju" ? ` (${t.quizJeju})` : ""}
          </p>
          {item.exception_where && item.exception_start && item.exception_end && (
            <p>
              · {seaName(item.exception_where, lang)}: {formatPeriod(item.exception_start, item.exception_end, lang)}
            </p>
          )}
          {item.may_change && <p>· {t.quizMayChange}</p>}
          <p className="mt-1">{t.quizWhy}</p>
          {closedNow && <p className="mt-1 font-display text-lg text-kid-red">🚫 {t.quizNow}</p>}
          <button
            type="button"
            onClick={() => setStep({ view, n: cur.n + 1, picked: null })}
            className="mt-3 rounded-pill border-2 border-kid-ink bg-kid-orange px-4 py-2 text-white shadow-pop"
          >
            {t.quizNext} →
          </button>
        </div>
      )}

      <p className="mt-3 text-[13px] text-kid-ink/70">
        {t.quizRemind}{" "}
        <a href={data.source_url} target="_blank" rel="noreferrer" className="underline">
          {t.quizSource}: <span lang="ko">{data.law}</span>
        </a>
      </p>
    </div>
  );
}
