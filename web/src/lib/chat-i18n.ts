// 바당이 챗봇([바당이에게 묻기]) 문구 — 한국어 · 영어 · 일본어 · 중국어(번체). (번역 검수 전)
// 참고자료(R1) 3줄 안내 · 공식 링크 이름은 플래너와 같은 문구(planner-i18n.ts)를 그대로 씁니다.
import type { Lang } from "./explorer-types";

export interface ChatText {
  tabPlan: string;
  tabChat: string;
  hello: string;
  suggestions: [string, string, string];
  label: string; // 글 칸 이름(화면 읽기용)
  placeholder: string;
  send: string;
  thinking: string;
  error: string;
  retry: string;
  aiNote: string;
  ruleReply: string;
  spotsTitle: string;
  reset: string;
}

export const CHAT_TEXT: Record<Lang, ChatText> = {
  ko: {
    tabPlan: "일정 짜기",
    tabChat: "바당이에게 묻기",
    hello: "제주 바다에 대해 궁금한 걸 물어봐! 해변 · 바다 생물 · 제주어 · 해녀 이야기 다 좋아.",
    suggestions: ["아기랑 가기 좋은 해변은?", "'바당'은 무슨 뜻이야?", "해녀는 바다에서 뭘 해?"],
    label: "바당이에게 물어볼 말",
    placeholder: "예: 비 오는 날 갈 만한 바닷가는?",
    send: "보내기",
    thinking: "바당이가 생각하는 중…",
    error: "바당이와 연결이 끊겼어요. 잠시 뒤 다시 보내 볼까요?",
    retry: "다시 보내기",
    aiNote: "AI 답이라 틀릴 수 있어요. 가기 전에 공식 안내를 확인해요.",
    ruleReply: "지금은 바당이가 AI 로 대답하기 어려워요. [일정 짜기]나 해안 지도를 써 봐요!",
    spotsTitle: "이야기에 나온 해안 명소",
    reset: "처음부터",
  },
  en: {
    tabPlan: "Plan a trip",
    tabChat: "Ask Badang",
    hello: "Ask me anything about Jeju's sea! Beaches, sea creatures, Jeju words, haenyeo divers — all good.",
    suggestions: ["Good beaches for a baby?", "What does 'badang' mean?", "What do haenyeo do in the sea?"],
    label: "Your question for Badang",
    placeholder: "e.g. A seaside spot for a rainy day?",
    send: "Send",
    thinking: "Badang is thinking…",
    error: "Lost connection to Badang. Try sending again in a moment?",
    retry: "Send again",
    aiNote: "This is an AI answer and may be wrong. Check official info before you go.",
    ruleReply: "Badang can't answer with AI right now. Try [Plan a trip] or the coast map!",
    spotsTitle: "Coastal spots in this chat",
    reset: "Start over",
  },
  ja: {
    tabPlan: "日程をつくる",
    tabChat: "バダンにきく",
    hello: "済州の海について気になることを聞いてね！浜辺・海の生きもの・済州語・海女の話、なんでもいいよ。",
    suggestions: ["赤ちゃんと行きやすい浜辺は？", "済州語の「バダン」ってどういう意味？", "海女は海で何をするの？"],
    label: "バダンへの質問",
    placeholder: "例：雨の日に行ける海辺は？",
    send: "送る",
    thinking: "バダンが考え中…",
    error: "バダンとの接続が切れました。少ししてからもう一度送ってみてね。",
    retry: "もう一度送る",
    aiNote: "AIの答えなのでまちがうことがあります。行く前に公式案内を確認してね。",
    ruleReply: "いまはバダンがAIで答えられません。［日程をつくる］や海岸マップを使ってみてね！",
    spotsTitle: "話に出てきた海岸の名所",
    reset: "はじめから",
  },
  zh: {
    tabPlan: "排行程",
    tabChat: "問問Badang",
    hello: "關於濟州的海，想知道什麼都可以問我！海灘、海洋生物、濟州話、海女的故事都可以。",
    suggestions: ["適合帶寶寶去的海灘？", "濟州話「Badang」是什麼意思？", "海女在海裡做什麼？"],
    label: "想問Badang的話",
    placeholder: "例如：下雨天可以去的海邊？",
    send: "送出",
    thinking: "Badang正在想…",
    error: "和Badang的連線中斷了。稍後再送一次好嗎？",
    retry: "再送一次",
    aiNote: "這是AI的回答，可能有錯。出發前請確認官方資訊。",
    ruleReply: "現在Badang無法用AI回答。試試［排行程］或海岸地圖吧！",
    spotsTitle: "對話中提到的海岸景點",
    reset: "重新開始",
  },
};
