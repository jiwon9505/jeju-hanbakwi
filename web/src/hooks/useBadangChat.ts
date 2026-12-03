"use client";

// 바당이 챗봇의 상태: 말풍선 목록 · 기다리는 중 · 오류. 서버가 꺼져 있어도 오류 상태로만 알리고 던지지 않아요.
// 대화는 이 화면 안(메모리)에만 두고 어디에도 저장하지 않아요(새로 고침하면 사라짐).
import { useRef, useState } from "react";
import { askBadang } from "@/lib/api";
import { buildChatRequest, cleanMessage, type ChatMessage } from "@/lib/badang-chat";
import type { Lang } from "@/lib/explorer-types";

export type ChatStatus = "idle" | "loading" | "error";

export function useBadangChat(lang: Lang) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<ChatStatus>("idle");
  // 처음부터를 누르면 늦게 온 앞의 답은 버려요
  const last = useRef(0);

  async function ask(text: string, before: ChatMessage[]) {
    const id = ++last.current;
    setStatus("loading");
    try {
      const reply = await askBadang(buildChatRequest(text, before, lang));
      if (id !== last.current) return;
      setMessages([...before, { role: "user", text }, { role: "model", reply }]);
      setStatus("idle");
    } catch {
      if (id === last.current) setStatus("error");
    }
  }

  /** 새 질문 보내기. 빈 글이거나 기다리는 중이면 아무것도 안 해요(두 번 보내기 막기). */
  function send(raw: string) {
    const text = cleanMessage(raw);
    if (!text || status === "loading") return false;
    // 내 말풍선은 바로 보이게, 앞 대화(before)는 이번 질문을 빼고
    const before = status === "error" ? messages.slice(0, -1) : messages;
    setMessages([...before, { role: "user", text }]);
    ask(text, before);
    return true;
  }

  /** 오류 뒤 [다시 보내기]: 마지막 내 글을 그대로 다시 */
  function retry() {
    const lastMsg = messages[messages.length - 1];
    if (status !== "error" || lastMsg?.role !== "user") return;
    ask(lastMsg.text, messages.slice(0, -1));
  }

  function reset() {
    last.current++;
    setMessages([]);
    setStatus("idle");
  }

  return { messages, status, send, retry, reset };
}
