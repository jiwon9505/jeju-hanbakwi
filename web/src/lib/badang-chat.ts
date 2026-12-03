// 바당이 챗봇(POST /kid-trip/chat)의 자료 모양과, 화면 없이 테스트할 계산. (기획: docs/badang-chat.md)
import type { AnswerNote } from "./kid-trip";
import type { Lang, RegionKey, SpotKind } from "./explorer-types";

export const CHAT_MESSAGE_MAX = 300;
/** 서버로 보내는 앞 대화 수(오래된 것까지 보내면 느리고 비싸요) */
export const CHAT_HISTORY_MAX = 6;
const TURN_TEXT_MAX = 600;

export interface ChatTurn {
  role: "user" | "model";
  text: string;
}

export interface ChatRequest {
  message: string;
  lang: Lang;
  history: ChatTurn[];
}

export interface ChatSpot {
  id: string;
  name: string;
  region: RegionKey;
  kind: SpotKind;
}

/** docs/api.md 의 POST /kid-trip/chat 응답 */
export interface ChatReply {
  /** source 가 rule 이면 빈 글 — 화면이 고른 언어로 안내해요 */
  reply: string;
  source: "ai" | "rule";
  notes: AnswerNote[];
  spots: ChatSpot[];
}

/** 대화창에 쌓이는 말풍선 */
export type ChatMessage = { role: "user"; text: string } | { role: "model"; reply: ChatReply };

/** 앞 대화: AI 가 답한 '질문 + 답' 짝만, 마지막 6개(3짝)까지.
 *  AI 가 답하지 못한 질문은 빼요 — Gemini 는 사람 · 바당이가 번갈아 말해야 해서. */
export function historyFor(messages: ChatMessage[]): ChatTurn[] {
  const pairs: ChatTurn[] = [];
  for (let i = 0; i + 1 < messages.length; i++) {
    const q = messages[i];
    const a = messages[i + 1];
    if (q.role === "user" && a.role === "model" && a.reply.source === "ai" && a.reply.reply) {
      pairs.push({ role: "user", text: q.text.slice(0, TURN_TEXT_MAX) }, { role: "model", text: a.reply.reply.slice(0, TURN_TEXT_MAX) });
      i++;
    }
  }
  return pairs.slice(-CHAT_HISTORY_MAX);
}

/** 보낼 글: 앞뒤 빈칸을 지우고 300자까지 */
export function cleanMessage(text: string): string {
  return text.trim().slice(0, CHAT_MESSAGE_MAX);
}

export function buildChatRequest(text: string, before: ChatMessage[], lang: Lang): ChatRequest {
  return { message: cleanMessage(text), lang, history: historyFor(before) };
}
