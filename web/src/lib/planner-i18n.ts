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
  datePick: string; // 날짜를 아직 안 골랐을 때 칸에 보이는 글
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
  linkTide: string; // 물때 — 국립해양조사원 바다누리
  nearby: string; // 그날 근처에 아이와 들르기 좋은 곳 — 제목
  indoor: string; // 실내라 비 와도 괜찮아요
  rainy: string; // 비 오는 날 코스도 받을지 고르는 단추
  travel: string; // {n} — 이동 어림(분)
  directions: string; // 길찾기는 지도 앱에서
  lunchTitle: string; // 점심 식당 제목
  lunchTown: string; // 같은 동네
  lunchRegion: string; // 같은 권역
  rainyTitle: string; // 비 오는 날 코스 제목
  rainyNone: string; // 가까운 실내가 없을 때
  safeWater: string; // 참고자료 3.7 물가 안전
  safeVillage: string; // 참고자료 3.7 마을어장(해루질까지) + 2절 챗봇 3번째 줄(보기만)
  safeHealth: string; // 참고자료 2절 챗봇 2번째 줄(안전 · 건강 · 법규)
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
    who: "아이 나이대는? (선택)",
    date: "시작 날짜 (선택)",
    datePick: "날짜 고르기",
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
    learning: "학습용 결과물(공식 안내 아님) · 자료에 있는 곳(해안 명소 · 관광지)만 넣어요",
    check: "가기 전에 공식 링크에서 확인해요",
    linkFerry: "배 운항",
    linkSea: "바다 날씨",
    linkVisit: "관광지 안내",
    linkTide: "물때(바다누리)",
    nearby: "근처에 아이와 들르기 좋은 곳",
    indoor: "실내",
    rainy: "☔ 비 오는 날 코스도 보기",
    travel: "약 {n}분 (어림)",
    directions: "길찾기는 지도 앱에서",
    lunchTitle: "점심 — 허니-팁 식당",
    lunchTown: "같은 동네",
    lunchRegion: "같은 쪽 바다",
    rainyTitle: "☔ 비 오는 날 코스 (실내)",
    rainyNone: "가까운 실내 장소가 자료에 없어요. 숙소에서 쉬어 가요.",
    safeWater: "갯바위 · 포구에 가기 전에 물때와 바다 날씨를 확인하고, 카약 · 스노클링은 구명조끼 필수. 위급하면 119.",
    safeVillage: "바다 체험은 눈으로! 마을어장의 전복 · 소라 등은 주인이 있어 따면 안 돼요. 해루질은 시간 · 장소 제한이 있을 수 있으니 제주도 안내를 확인하세요. 해녀 작업장 · 마을어장 · 보호구역은 보기만 하고 들어가거나 채취하지 않아요.",
    safeHealth: "안전 · 건강(멀미약 포함) · 법규는 일반 정보만 알려 줘요. 현장 안내와 전문가 확인이 우선이에요.",
    companions: { baby: "아기 (0~3세)", preschool: "유치원생 (4~6세)", elementary: "초등학생 (7~12세)", teen: "중 · 고등학생 (13~18세)" },
    notes: {
      easy_walk: "계단이 많거나 길이 가파른 곳은 뺐어요.",
      boat: "배는 날씨 때문에 갑자기 안 뜰 수 있어요. 신분증을 챙기고, 운항은 공식 링크에서 확인하세요.",
      cold_sea: "아직 바닷물이 차가운 때예요. 물놀이 대신 모래놀이 · 산책을 해요.",
      missing: "말한 곳을 다 넣지 못했어요. 날을 늘리면 더 넣을 수 있어요.",
      rest: "어린아이와 함께라 하루 1~2곳만 넣었어요. 점심 뒤 낮잠 · 간식 시간을 꼭 가져요.",
      sea_red: "오늘 바다 신호등이 빨강이에요. 바다 대신 '비 오는 날 코스'(실내)로 가요.",
      sea_unknown: "오늘 바다 정보를 받지 못했어요. 안전하다는 뜻이 아니니, 가기 전에 아래 공식 바다 날씨를 꼭 확인하세요.",
      no_indoor: "비 오는 날 코스에 넣을 가까운 실내 장소가 자료에 없는 날이 있어요.",
      ask_official: "배 운항 · 결항 · 요금 · 개방 시간은 자주 바뀌어서 바당이가 추측해서 말하지 않아요. 아래 공식 링크에서 확인하세요!",
      safety_first: "안전 · 건강(멀미 포함) · 법규는 일반 정보만 알려 줄 수 있어요. 현장 안내와 전문가(의사 · 약사 · 안전요원) 확인이 우선이에요. 위급하면 119!",
      look_only: "해녀 작업장 · 마을어장 · 보호구역은 보기만 해요. 들어가거나 해산물을 따지 않아요. 사진도 먼저 물어봐요.",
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
    who: "Child's age group? (optional)",
    date: "Start date (optional)",
    datePick: "Pick a date",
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
    learning: "Learning project (not official guidance) · Only places from our data (coast spots · attractions)",
    check: "Check the official links before you go",
    linkFerry: "Ferry status",
    linkSea: "Sea weather",
    linkVisit: "Visit Jeju",
    linkTide: "Tides (KHOA)",
    nearby: "Kid-friendly places nearby",
    indoor: "indoor",
    rainy: "☔ Also show a rainy-day plan",
    travel: "about {n} min (estimate)",
    directions: "Get directions in a map app",
    lunchTitle: "Lunch — Honey-Tip places",
    lunchTown: "same area",
    lunchRegion: "same side of the island",
    rainyTitle: "☔ Rainy-day plan (indoors)",
    rainyNone: "No indoor place nearby in our data. Take a rest at your stay.",
    safeWater: "Check the tides and sea weather before going to rocky shores or harbors. Life jackets are a must for kayaking and snorkeling. In an emergency, call 119.",
    safeVillage: "Enjoy the sea with your eyes! Abalone and conch in village fishing grounds belong to the villagers, so don't take them. Night shore foraging (haerujil) may be limited by time and place, so check Jeju Province's guidance. Haenyeo work areas, village fishing grounds and protected areas are for looking only: don't go in or take anything.",
    safeHealth: "For safety, health (including motion-sickness medicine) and rules, we only give general information. On-site guidance and experts come first.",
    companions: { baby: "Baby (0–3)", preschool: "Preschooler (4–6)", elementary: "Elementary (7–12)", teen: "Middle & high school (13–18)" },
    notes: {
      easy_walk: "We skipped places with lots of stairs or steep paths.",
      boat: "Boats can be cancelled suddenly because of the weather. Bring ID, and check sailings on the official link.",
      cold_sea: "The sea is still cold. Try sand play or a walk instead of swimming.",
      missing: "We couldn't fit every place you named. Add a day to fit more.",
      rest: "With little ones, we kept it to 1–2 places a day. Leave time for a nap and snacks after lunch.",
      sea_red: "Today's sea signal is red. Go with the indoor rainy-day plan instead of the sea.",
      sea_unknown: "We couldn't get today's sea info. That doesn't mean it's safe — check the official sea weather below before you go.",
      no_indoor: "On some days there's no indoor place nearby in our data for a rainy-day plan.",
      ask_official: "Ferry runs, cancellations, prices and opening hours change often, so Badang won't guess. Please check the official links below!",
      safety_first: "For safety, health (including seasickness) and laws, Badang can only share general info. On-site guidance and experts (doctors, pharmacists, lifeguards) come first. In an emergency, call 119!",
      look_only: "Haenyeo work areas, village fishing grounds and protected areas are for looking only. Don't go in or pick seafood, and ask before taking photos.",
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
    who: "子どもの年齢は？（任意）",
    date: "出発日（任意）",
    datePick: "日付をえらぶ",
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
    learning: "学習用の成果物（公式案内ではありません）・資料にある場所（海岸の名所・観光地）だけ入れます",
    check: "行く前に公式リンクで確かめよう",
    linkFerry: "船の運航",
    linkSea: "海の天気",
    linkVisit: "観光地案内",
    linkTide: "潮の時間（バダヌリ）",
    nearby: "近くで子どもと立ち寄れるところ",
    indoor: "屋内",
    rainy: "☔ 雨の日コースも見る",
    travel: "約{n}分（目安）",
    directions: "道案内は地図アプリで",
    lunchTitle: "お昼 — ハニー・ティップのお店",
    lunchTown: "同じ町",
    lunchRegion: "同じ側の海",
    rainyTitle: "☔ 雨の日コース（屋内）",
    rainyNone: "近くの屋内スポットがデータにないよ。宿でひと休みしよう。",
    safeWater: "磯や港に行く前に潮の満ち引きと海の天気を確かめ、カヤック・シュノーケリングはライフジャケット必須。緊急時は119。",
    safeVillage: "海の体験は目で楽しもう！村の漁場のアワビやサザエには持ち主がいるので、とってはいけません。夜の磯遊び（ヘルジル）は時間・場所の制限があることがあるので、済州道の案内を確かめてね。海女の作業場・村の漁場・保護区域は見るだけで、入ったりとったりしません。",
    safeHealth: "安全・健康（酔い止めを含む）・きまりは一般的な情報だけ伝えるよ。現地の案内と専門家の確認が優先です。",
    companions: { baby: "赤ちゃん（0〜3歳）", preschool: "園児（4〜6歳）", elementary: "小学生（7〜12歳）", teen: "中高生（13〜18歳）" },
    notes: {
      easy_walk: "階段が多い場所や坂が急な場所は外したよ。",
      boat: "船は天気のせいで急に出ないことがあるよ。身分証を持って、運航は公式リンクで確かめてね。",
      cold_sea: "まだ海の水が冷たい時期だよ。水遊びの代わりに砂遊びや散歩をしよう。",
      missing: "言ってくれた場所を全部は入れられなかったよ。日数を増やすともっと入るよ。",
      rest: "小さな子と一緒なので1日1〜2か所にしたよ。お昼のあとはお昼寝・おやつの時間をとろう。",
      sea_red: "今日の海の信号は赤だよ。海のかわりに「雨の日コース」（屋内）に行こう。",
      sea_unknown: "今日の海の情報を受け取れなかったよ。安全という意味ではないので、出かける前に下の公式の海の天気を必ず確認してね。",
      no_indoor: "雨の日コースに入れる近くの屋内スポットがデータにない日があるよ。",
      ask_official: "船の運航・欠航・料金・開いている時間はよく変わるので、バダンイは推測で言わないよ。下の公式リンクで確認してね！",
      safety_first: "安全・健康（船酔いも）・法律は一般的な情報だけ伝えられるよ。現地の案内と専門家（医師・薬剤師・ライフガード）の確認が優先。緊急なら119！",
      look_only: "海女の作業場・村の漁場・保護区域は見るだけ。入ったり海産物をとったりしないよ。写真もまず聞いてね。",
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
    who: "孩子的年齡層？（可不選）",
    date: "出發日期（可不選）",
    datePick: "選擇日期",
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
    learning: "學習用成果（非官方指南）・只排資料中的地點（海岸景點・觀光地）",
    check: "出發前請到官方連結確認",
    linkFerry: "船班運航",
    linkSea: "海上天氣",
    linkVisit: "觀光資訊",
    linkTide: "潮汐（Badanuri）",
    nearby: "附近適合帶孩子順道去的地方",
    indoor: "室內",
    rainy: "☔ 也看雨天行程",
    travel: "約 {n} 分鐘（估算）",
    directions: "路線請用地圖 App 查",
    lunchTitle: "午餐 — 甜蜜小撇步餐廳",
    lunchTown: "同一區",
    lunchRegion: "同一側海邊",
    rainyTitle: "☔ 雨天行程（室內）",
    rainyNone: "資料裡附近沒有室內景點。在住處休息一下吧。",
    safeWater: "去礁岩、港口前先確認潮汐和海上天氣，划獨木舟、浮潛一定要穿救生衣。緊急時撥119。",
    safeVillage: "海邊體驗用眼睛看就好！村落漁場的鮑魚、海螺都有主人，不可以採。夜間趕海（haerujil）可能有時間、地點限制，請確認濟州道的公告。海女作業場、村落漁場、保護區只能看，不進入也不採集。",
    safeHealth: "安全、健康（含暈船藥）、法規只提供一般資訊，以現場指示和專家確認為優先。",
    companions: { baby: "嬰幼兒（0–3歲）", preschool: "幼兒園（4–6歲）", elementary: "小學生（7–12歲）", teen: "國高中生（13–18歲）" },
    notes: {
      easy_walk: "已排除樓梯多或路很陡的地方。",
      boat: "船可能因天氣突然停駛。請帶身分證，並到官方連結確認運航。",
      cold_sea: "海水還很冷，改玩沙或散步吧。",
      missing: "沒辦法排進你說的所有地方。多加一天就能排進更多。",
      rest: "帶著小小孩，所以一天只排 1～2 個地方。午餐後記得留午睡和點心時間。",
      sea_red: "今天的海況燈號是紅色。改走「雨天行程」（室內），不去海邊。",
      sea_unknown: "今天沒能取得海況資訊。這不代表安全，出發前請務必到下方官方海上天氣確認。",
      no_indoor: "有些日子資料裡附近沒有可排進雨天行程的室內景點。",
      ask_official: "船班、停航、費用和開放時間常常變動，所以巴當不會用猜的。請到下方官方連結確認！",
      safety_first: "安全、健康（含暈船）和法規只能提供一般資訊。以現場指引和專業人員（醫師、藥師、救生員）確認為優先。緊急時撥119！",
      look_only: "海女作業場、村落漁場和保護區只能看。不進入、不採海產，拍照也要先詢問。",
    },
  },
};

/** '{n}일' 같은 틀에 숫자 넣기 */
export function withN(template: string, n: number): string {
  return template.replace("{n}", String(n));
}
