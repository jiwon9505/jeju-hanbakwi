// 바당이 플래너(돌아다니는 챗봇) 문구 — 한국어 · 영어 · 일본어 · 중국어(번체). (번역 검수 전)
// 첫 화면 문구(explorer-i18n.ts)가 길어서 플래너 것만 따로 둡니다.
import type { Companion, TripNote } from "./kid-trip";
import type { Lang } from "./explorer-types";

export interface PlanText {
  bubble: string; // 돌아다니는 바당이 말풍선
  open: string; // 바당이 단추를 읽어 줄 때
  title: string;
  close: string;
  hello: string;
  wish: string;
  wishPh: string;
  days: string;
  dayN: string; // {n}
  who: string;
  date: string;
  go: string;
  loading: string;
  error: string;
  retry: string;
  again: string;
  reply: string;
  dayTitle: string; // {n}
  morning: string;
  afternoon: string;
  lunch: string;
  empty: string;
  noWish: string;
  learning: string; // 학습용 결과물 표시
  check: string; // '확인하기' 제목
  linkFerry: string;
  linkSea: string;
  linkVisit: string;
  safeWater: string; // 참고자료 3.7 물가 안전
  safeVillage: string; // 참고자료 3.7 마을어장
  companions: Record<Companion, string>;
  notes: Record<TripNote, string>;
}

export const PLAN_TEXT: Record<Lang, PlanText> = {
  ko: {
    bubble: "일정 짜 줄까?",
    open: "바당이 플래너 열기",
    title: "바당이 플래너",
    close: "닫기",
    hello: "안녕! 나는 바당이야. 어떤 여행을 하고 싶은지 말해 줘. 아이와 다니기 좋은 제주 바다 일정을 짜 줄게!",
    wish: "하고 싶은 여행",
    wishPh: "예) 애월 숙소예요. 협재에서 모래놀이 하고 싶어요",
    days: "며칠 가나요?",
    dayN: "{n}일",
    who: "누구와 가나요? (선택)",
    date: "시작 날짜 (선택)",
    go: "일정 짜기",
    loading: "바당이가 일정을 짜고 있어요…",
    error: "앗, 서버에 닿지 않았어요. 잠시 뒤 다시 눌러 주세요.",
    retry: "다시 해 보기",
    again: "다시 짜기",
    reply: "이렇게 다녀 보는 건 어때? 하루에 한 쪽 바다만 돌아서 차 타는 시간이 짧아!",
    dayTitle: "{n}일째",
    morning: "오전",
    afternoon: "오후",
    lunch: "점심은 '바당이의 허니-팁'에서 골라요",
    empty: "이날은 더 넣을 곳이 없었어요. 숙소 근처에서 쉬어 가요.",
    noWish: "(바라는 것 없이 짰어요)",
    learning: "학습용 결과물(공식 안내 아님) · 자료에 있는 해안 명소만 넣어요",
    check: "가기 전에 공식 링크에서 확인해요",
    linkFerry: "배 운항",
    linkSea: "바다 날씨",
    linkVisit: "관광지 안내",
    safeWater: "갯바위 · 포구에 가기 전에 물때와 바다 날씨를 확인하고, 카약 · 스노클링은 구명조끼 필수. 위급하면 119.",
    safeVillage: "바다 체험은 눈으로! 마을어장의 전복 · 소라 등은 주인이 있어 따면 안 돼요.",
    companions: { baby: "아기와", kid: "어린이와", grandparents: "할머니 · 할아버지와", friends: "친구 가족과" },
    notes: {
      easy_walk: "계단이 많거나 길이 가파른 곳은 뺐어요.",
      boat: "배는 날씨 때문에 갑자기 안 뜰 수 있어요. 신분증을 챙기고, 운항은 공식 링크에서 확인하세요.",
      cold_sea: "아직 바닷물이 차가운 때예요. 물놀이 대신 모래놀이 · 산책을 해요.",
      missing: "말한 곳을 다 넣지 못했어요. 날을 늘리면 더 넣을 수 있어요.",
    },
  },
  en: {
    bubble: "Need a trip plan?",
    open: "Open Badang's planner",
    title: "Badang's Planner",
    close: "Close",
    hello: "Hi! I'm Badang. Tell me what kind of trip you'd like, and I'll plan a kid-friendly day by Jeju's sea!",
    wish: "Your trip wish",
    wishPh: "e.g. We stay in Aewol and want to play in the sand at Hyeopjae",
    days: "How many days?",
    dayN: "{n} day(s)",
    who: "Who's coming? (optional)",
    date: "Start date (optional)",
    go: "Make my plan",
    loading: "Badang is making your plan…",
    error: "Oops, we couldn't reach the server. Please try again in a moment.",
    retry: "Try again",
    again: "Plan again",
    reply: "How about this? You stay on one side of the island each day, so there's less time in the car!",
    dayTitle: "Day {n}",
    morning: "Morning",
    afternoon: "Afternoon",
    lunch: "Pick lunch from Badang's Honey-Tips",
    empty: "Nothing more to add for this day. Take it easy near your stay.",
    noWish: "(Planned without a wish)",
    learning: "Learning project (not official guidance) · Only coast spots from our data",
    check: "Check the official links before you go",
    linkFerry: "Ferry status",
    linkSea: "Sea weather",
    linkVisit: "Visit Jeju",
    safeWater: "Check the tides and sea weather before going to rocky shores or harbors. Life jackets are a must for kayaking and snorkeling. In an emergency, call 119.",
    safeVillage: "Enjoy the sea with your eyes! Abalone and conch in village fishing grounds belong to the villagers, so don't take them.",
    companions: { baby: "With a baby", kid: "With kids", grandparents: "With grandparents", friends: "With friends' families" },
    notes: {
      easy_walk: "We skipped places with lots of stairs or steep paths.",
      boat: "Boats can be cancelled suddenly because of the weather. Bring ID, and check sailings on the official link.",
      cold_sea: "The sea is still cold. Try sand play or a walk instead of swimming.",
      missing: "We couldn't fit every place you named. Add a day to fit more.",
    },
  },
  ja: {
    bubble: "日程をつくろうか？",
    open: "バダンのプランナーを開く",
    title: "バダンのプランナー",
    close: "閉じる",
    hello: "こんにちは！ぼくはバダン。どんな旅をしたいか教えてね。子どもと回りやすい済州の海の日程をつくるよ！",
    wish: "したい旅",
    wishPh: "例）涯月に泊まります。挟才で砂遊びがしたいです",
    days: "何日行きますか？",
    dayN: "{n}日",
    who: "だれと行きますか？（任意）",
    date: "出発日（任意）",
    go: "日程をつくる",
    loading: "バダンが日程をつくっているよ…",
    error: "あれ、サーバーにつながりませんでした。少ししてからもう一度押してね。",
    retry: "もう一度",
    again: "つくり直す",
    reply: "こんなふうに回るのはどう？1日に1つの方面の海だけ回るから、車に乗る時間が短いよ！",
    dayTitle: "{n}日目",
    morning: "午前",
    afternoon: "午後",
    lunch: "お昼は「バダンのハニー・ティップ」から選ぼう",
    empty: "この日はほかに入れる場所がありませんでした。宿の近くでのんびりしよう。",
    noWish: "（希望なしでつくりました）",
    learning: "学習用の成果物（公式案内ではありません）・資料にある海岸の名所だけ入れます",
    check: "行く前に公式リンクで確かめよう",
    linkFerry: "船の運航",
    linkSea: "海の天気",
    linkVisit: "観光地案内",
    safeWater: "磯や港に行く前に潮の満ち引きと海の天気を確かめ、カヤック・シュノーケリングはライフジャケット必須。緊急時は119。",
    safeVillage: "海の体験は目で楽しもう！村の漁場のアワビやサザエには持ち主がいるので、とってはいけません。",
    companions: { baby: "赤ちゃんと", kid: "子どもと", grandparents: "おじいちゃん・おばあちゃんと", friends: "友だち家族と" },
    notes: {
      easy_walk: "階段が多い場所や坂が急な場所は外したよ。",
      boat: "船は天気のせいで急に出ないことがあるよ。身分証を持って、運航は公式リンクで確かめてね。",
      cold_sea: "まだ海の水が冷たい時期だよ。水遊びの代わりに砂遊びや散歩をしよう。",
      missing: "言ってくれた場所を全部は入れられなかったよ。日数を増やすともっと入るよ。",
    },
  },
  zh: {
    bubble: "幫你排行程？",
    open: "打開 Badang 行程小幫手",
    title: "Badang 行程小幫手",
    close: "關閉",
    hello: "你好！我是 Badang。告訴我你想要什麼樣的旅行，我來排適合帶孩子的濟州海邊行程！",
    wish: "想要的旅行",
    wishPh: "例）住在涯月，想在挾才玩沙",
    days: "去幾天？",
    dayN: "{n}天",
    who: "和誰一起去？（可不選）",
    date: "出發日期（可不選）",
    go: "排行程",
    loading: "Badang 正在排行程…",
    error: "哎呀，連不上伺服器。請稍後再按一次。",
    retry: "再試一次",
    again: "重新排",
    reply: "這樣走走看如何？每天只逛一邊的海，坐車時間比較短！",
    dayTitle: "第{n}天",
    morning: "上午",
    afternoon: "下午",
    lunch: "午餐從「Badang 的甜蜜小撇步」挑",
    empty: "這天沒有其他地方可排了，在住處附近休息吧。",
    noWish: "（沒有特別希望，照基本排）",
    learning: "學習用成果（非官方指南）・只排資料中的海岸景點",
    check: "出發前請到官方連結確認",
    linkFerry: "船班運航",
    linkSea: "海上天氣",
    linkVisit: "觀光資訊",
    safeWater: "去礁岩、港口前先確認潮汐和海上天氣，划獨木舟、浮潛一定要穿救生衣。緊急時撥119。",
    safeVillage: "海邊體驗用眼睛看就好！村落漁場的鮑魚、海螺都有主人，不可以採。",
    companions: { baby: "帶寶寶", kid: "帶小孩", grandparents: "和爺爺奶奶", friends: "和朋友家庭" },
    notes: {
      easy_walk: "已排除樓梯多或路很陡的地方。",
      boat: "船可能因天氣突然停駛。請帶身分證，並到官方連結確認運航。",
      cold_sea: "海水還很冷，改玩沙或散步吧。",
      missing: "沒辦法排進你說的所有地方。多加一天就能排進更多。",
    },
  },
};

/** '{n}일' 같은 틀에 숫자 넣기 */
export function withN(template: string, n: number): string {
  return template.replace("{n}", String(n));
}
