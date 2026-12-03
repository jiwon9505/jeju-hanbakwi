import { afterEach, describe, expect, it, vi } from "vitest";
import { askBadang } from "./api";
import { buildChatRequest, CHAT_HISTORY_MAX, cleanMessage, historyFor, type ChatMessage, type ChatReply } from "./badang-chat";
import { CHAT_TEXT } from "./chat-i18n";

const ai = (reply: string): ChatReply => ({ reply, source: "ai", notes: [], spots: [] });
const rule: ChatReply = { reply: "", source: "rule", notes: ["ask_official"], spots: [] };

describe("바당이 챗봇 요청 만들기", () => {
  it("글은 앞뒤 빈칸을 지우고 300자까지", () => {
    expect(cleanMessage("  안녕  ")).toBe("안녕");
    expect(cleanMessage("가".repeat(400))).toHaveLength(300);
  });

  it("앞 대화는 AI 가 답한 질문 · 답 짝만, 사람 → 바당이 순서로", () => {
    const messages: ChatMessage[] = [
      { role: "user", text: "배 요금?" },
      { role: "model", reply: rule }, // AI 가 답하지 못한 짝은 빼요
      { role: "user", text: "해변 추천" },
      { role: "model", reply: ai("협재 좋아!") },
    ];
    expect(historyFor(messages)).toEqual([
      { role: "user", text: "해변 추천" },
      { role: "model", text: "협재 좋아!" },
    ]);
  });

  it("앞 대화는 마지막 6개까지, 한 개는 600자까지", () => {
    const messages: ChatMessage[] = [];
    for (let i = 0; i < 5; i++) messages.push({ role: "user", text: `질문${i}` }, { role: "model", reply: ai(i === 4 ? "가".repeat(900) : `답${i}`) });
    const history = historyFor(messages);
    expect(history).toHaveLength(CHAT_HISTORY_MAX);
    expect(history[0]).toEqual({ role: "user", text: "질문2" });
    expect(history[5].text).toHaveLength(600);
  });

  it("요청 = 이번 글 + 고른 언어 + 앞 대화", () => {
    expect(buildChatRequest(" 바당이 뭐야? ", [], "en")).toEqual({ message: "바당이 뭐야?", lang: "en", history: [] });
  });
});

describe("바당이 챗봇 문구", () => {
  it("네 언어 문구 키가 같고, 한국어 밖에는 한글이 없어요", () => {
    for (const lang of ["en", "ja", "zh"] as const) {
      expect(Object.keys(CHAT_TEXT[lang]), lang).toEqual(Object.keys(CHAT_TEXT.ko));
      expect(JSON.stringify(CHAT_TEXT[lang]), lang).not.toMatch(/[가-힣]/);
      expect(CHAT_TEXT[lang].suggestions).toHaveLength(3);
    }
  });

  it("AI 답이라 틀릴 수 있다는 표시와 AI 없이 답할 때 안내가 있어요", () => {
    expect(CHAT_TEXT.ko.aiNote).toContain("틀릴 수 있어요");
    expect(CHAT_TEXT.ko.ruleReply).toContain("일정 짜기");
  });
});

describe("askBadang — 서버 부르기", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("POST /kid-trip/chat 으로 보내고 답을 돌려줘요", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(ai("안녕!")), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const body = buildChatRequest("안녕", [], "ko");
    await expect(askBadang(body)).resolves.toEqual(ai("안녕!"));
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/kid-trip\/chat$/);
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual(body);
  });

  it("서버가 오류면 던져요(화면은 오류 상태로)", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 422 })));
    await expect(askBadang(buildChatRequest("안녕", [], "ko"))).rejects.toThrow("422");
  });
});
