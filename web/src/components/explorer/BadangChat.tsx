"use client";

// [바당이에게 묻기] — 바당이 대화창의 챗봇 칸. 서버(POST /kid-trip/chat)가 Gemini 로 답해요. (기획: docs/badang-chat.md)
// 서버 부르기 · 대화 상태는 hooks/useBadangChat(BadangPlanner 가 들고 있다가 넘겨줌), 앞 대화 고르기 같은 계산은 lib/badang-chat.ts.
// 운항 · 안전 · 마을어장 질문엔 AI 답과 따로 참고자료(R1) 3줄 안내와 공식 링크를 붙여요(플래너와 같은 문구).
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ExternalLink, MapPin, RotateCcw, Send } from "lucide-react";
import { BadangSays } from "./BadangSays";
import type { useBadangChat } from "@/hooks/useBadangChat";
import { CHAT_MESSAGE_MAX, type ChatReply } from "@/lib/badang-chat";
import { CHAT_TEXT, type ChatText } from "@/lib/chat-i18n";
import { REF_LINKS } from "@/lib/explorer-data";
import type { Lang } from "@/lib/explorer-types";
import { answerNotes, spotName } from "@/lib/kid-trip";
import { PLAN_TEXT, type PlanText } from "@/lib/planner-i18n";

export function BadangChat({ lang, chat, onSpot }: { lang: Lang; chat: ReturnType<typeof useBadangChat>; onSpot: () => void }) {
  const c = CHAT_TEXT[lang];
  const p = PLAN_TEXT[lang];
  const [text, setText] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const busy = chat.status === "loading";

  // 효과 함수는 아무것도 돌려주지 않게 { } 로 감싸요(돌려준 값을 React 가 '정리 함수'로 부르다 멈춰요)
  useEffect(() => {
    input.current?.focus();
  }, []);
  // 새 말풍선이 붙으면 맨 아래가 보이게
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "nearest" });
  }, [chat.messages.length, chat.status]);

  function send(value: string) {
    if (chat.send(value)) setText("");
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    send(text);
  }

  return (
    <>
      <BadangSays>{c.hello}</BadangSays>

      {chat.messages.length === 0 && (
        <div className="flex flex-wrap gap-1.5">
          {c.suggestions.map((s) => (
            <button key={s} type="button" disabled={busy} onClick={() => send(s)} className="min-h-10 rounded-pill border-2 border-kid-ink bg-white px-3 text-left text-[14px] disabled:opacity-50">
              {s}
            </button>
          ))}
        </div>
      )}

      {chat.messages.map((m, i) =>
        m.role === "user" ? (
          <div key={i} className="max-w-[85%] self-end whitespace-pre-wrap rounded-[14px] rounded-br-sm border-2 border-kid-ink bg-kid-mint-light px-3 py-2 text-[15px]">
            {m.text}
          </div>
        ) : (
          <ChatAnswer key={i} reply={m.reply} lang={lang} c={c} p={p} onSpot={onSpot} />
        ),
      )}

      {busy && (
        <BadangSays>
          <span role="status" className="badang-typing">{c.thinking}</span>
        </BadangSays>
      )}
      {chat.status === "error" && (
        <div role="alert" className="flex flex-col items-start gap-2 rounded-[12px] border-2 border-kid-ink bg-kid-coral-light px-3 py-2 text-[15px]">
          ⚠️ {c.error}
          <button type="button" onClick={chat.retry} className="flex min-h-10 items-center gap-1.5 rounded-pill border-2 border-kid-ink bg-white px-3 text-[14px]">
            <RotateCcw size={15} aria-hidden="true" />
            {c.retry}
          </button>
        </div>
      )}

      <form onSubmit={onSubmit} className="flex items-end gap-2 rounded-[14px] border-2 border-kid-ink bg-kid-yellow-light p-2">
        <textarea
          ref={input}
          aria-label={c.label}
          value={text}
          maxLength={CHAT_MESSAGE_MAX}
          rows={2}
          placeholder={c.placeholder}
          onChange={(e) => setText(e.target.value)}
          // Enter 로 보내고, Shift+Enter 는 줄 바꿈. 한글 조합 중 Enter 는 보내지 않아요.
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              send(text);
            }
          }}
          className="min-h-12 grow resize-none rounded-[10px] border-2 border-kid-ink bg-white px-2.5 py-1.5 text-[15px]"
        />
        <button
          type="submit"
          disabled={busy || !text.trim()}
          className="flex min-h-12 shrink-0 items-center gap-1.5 rounded-pill border-[2.5px] border-kid-ink bg-kid-orange px-4 font-display text-[16px] text-white shadow-pop disabled:opacity-50 disabled:shadow-none"
        >
          <Send size={16} aria-hidden="true" />
          {c.send}
        </button>
      </form>

      {chat.messages.length > 0 && (
        <button type="button" onClick={chat.reset} className="flex min-h-10 items-center gap-1.5 self-start rounded-pill border-2 border-kid-ink bg-white px-3 text-[14px]">
          <RotateCcw size={15} aria-hidden="true" />
          {c.reset}
        </button>
      )}
      <div ref={bottom} />
    </>
  );
}

/** 바당이 답 한 개: AI 답(없으면 안내) · AI 표시 · R1 안내 · 공식 링크 · 명소 단추 */
function ChatAnswer({ reply, lang, c, p, onSpot }: { reply: ChatReply; lang: Lang; c: ChatText; p: PlanText; onSpot: () => void }) {
  const answers = answerNotes(reply.notes);
  const ai = reply.source === "ai" && reply.reply;
  return (
    <BadangSays>
      <p className="whitespace-pre-wrap">{ai ? reply.reply : c.ruleReply}</p>
      {ai && <p className="mt-1.5 text-[12px] text-kid-ink/60">🤖 {c.aiNote}</p>}

      {answers.length > 0 && (
        <>
          <ul className="mt-2 flex flex-col gap-1.5">
            {answers.map((n) => (
              <li key={n} className="rounded-[12px] border-2 border-kid-ink bg-kid-coral-light px-2.5 py-2 text-[14px] leading-snug">
                {n === "ask_official" ? "🔗" : n === "safety_first" ? "🩺" : "👀"} {p.notes[n]}
              </li>
            ))}
          </ul>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {([[REF_LINKS.ferryStatus, p.linkFerry], [REF_LINKS.seaWeather, p.linkSea], [REF_LINKS.visitjeju, p.linkVisit]] as const).map(([href, label]) => (
              <a key={href} href={href} target="_blank" rel="noreferrer" className="flex min-h-10 items-center gap-1 rounded-pill border-2 border-kid-ink bg-kid-mint px-3 text-[14px] no-underline">
                {label}
                <ExternalLink size={13} aria-hidden="true" />
              </a>
            ))}
          </div>
        </>
      )}

      {/* DB 에 있는 해안 명소만 단추로 — 누르면 대화창을 닫고 해안 지도로 */}
      {reply.spots.length > 0 && (
        <>
          <p className="mt-2 text-[13px] text-kid-ink/70">{c.spotsTitle}</p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {reply.spots.map((s) => (
              <a key={s.id} href="#coast" onClick={onSpot} className="flex min-h-10 items-center gap-1 rounded-pill border-2 border-kid-ink bg-white px-3 text-[14px] no-underline">
                <MapPin size={14} aria-hidden="true" />
                {spotName(s.name, s.region, lang)}
              </a>
            ))}
          </div>
        </>
      )}
    </BadangSays>
  );
}
