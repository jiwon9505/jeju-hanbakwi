// 첫 화면 문구 — 한국어 · 영어 · 일본어 · 중국어(번체). (번역 검수 전)
// 번역할 수 없는 고유 이름·제주어는 explorer-data.ts 에서 소리 나는 대로 적습니다.
import type { CrewId, Lang, Localized, RegionKey, SpotKind } from "./explorer-types";

export const LANG_OPTIONS: { code: Lang; label: string }[] = [
  { code: "ko", label: "한국어" },
  { code: "en", label: "EN" },
  { code: "ja", label: "日本語" },
  { code: "zh", label: "中文" },
];

const KO = {
  brand: "꼬마 탐험대",
  navLabel: "주 메뉴", navCoast: "해안 지도", navWords: "바다 낱말", navManners: "약속 · 안내", langLabel: "언어 선택",
  heroPre: "꼬마 탐험대의", heroTitle1: "제주 바다", heroTitle2: "암호해독",
  heroLead: "제주 해안의 포구 · 항 · 해변을 돌며 암호를 풀면, 해녀 삼춘들이 쓰던 제주어 바다 낱말이 나타나요.",
  btnMap: "해안 지도 열기", btnWords: "오늘의 낱말 보기",
  crewTitle: "함께 갈 꼬마 탐험대 크루", crewSub: "눌러 보세요! 제주어로 인사해요", crewListen: "인사 듣기",
  koOnlyNote: "",
  sec1Label: "핵심 구성 1", sec1Title: "4대 권역 해안 151선", sec1Desc: "동 · 서 · 남 · 북 바다를 골라 포구, 항, 해변, 해안 명소를 지도와 카드로 찾아봐요.",
  mapNote: "지도는 위치를 단순하게 나타낸 그림이에요", tapHint: "눌러서 자세히 보기", wordHere: "이곳의 바다 낱말", wordLink: "낱말 카드 보기 ›",
  badge: "눈으로만 감상해 주세요", badgeSide: "작업장 · 어장 안내 ›",
  sec2Label: "핵심 구성 2", sec2Title: "오늘의 바다 낱말 카드", sec2Desc: "장소에서 떠올려 볼 제주어의 뜻, 발음, 해녀 삼춘의 일하는 이야기를 짧게 읽어요.",
  meaningLabel: "뜻", storyLabel: "해녀 삼춘 이야기", listen: "소리 내어 듣기",
  sec3Label: "핵심 구성 3", sec3Title: "바다에서 지킬 것",
  r1: "해녀 작업장 (불턱 · 탈의장)", r1d: "해녀 삼춘의 일터예요. 들어가지 않아요.",
  r2: "마을어장", r2d: "마을이 가꾸는 바다 밭이에요. 해산물을 따지 않아요.",
  r3: "보호구역 · 출입 통제", r3d: "표지가 있으면 밖에서만 봐요.",
  wave: "파도가 높은 날은 방파제와 갯바위에 가까이 가지 않아요.",
  officialTitle: "가기 전에 공식 안내 확인", officialNote: "배편 시간 · 개방 시간 · 요금은 자주 바뀌어서 이 페이지에 적지 않아요. 아래 공식 페이지에서 확인해요.",
  visitjeju: "비짓제주", visitjejuD: "제주관광공사 · 관광지 개방 · 요금 · 섬 여객선",
  ferry: "[해운사 공식 페이지]", ferryD: "우도 등 섬 배편 운항 시간 · 결항 (주소 준비 중)",
  khoa: "바다누리 해양정보", khoaD: "국립해양조사원 · 물때 · 조석 예보",
  kma: "기상청 날씨누리", kmaD: "바다 날씨 · 풍랑 특보",
  foot1: "꼬마 탐험대 · 학습용 샘플", foot2: "제주어 뜻과 지킬 것은 공식 안내와 함께 확인해 주세요",
  missionWord: "미션",
  nearbyTitle: "가까운 어린이 갈 곳",
  nearbyNote: "해안마다 겹치지 않게 가장 가까운 한 곳을 골랐어요. 거리는 지도 위 직선거리이고, 가는 길 · 운영 시간 · 요금은 공식 안내에서 확인해요.",
  photoBy: "사진", noPhoto: "아직 저작권 없는 사진을 찾지 못했어요",
  photoLoading: "사진을 불러오는 중이에요", photoError: "서버에 연결하지 못해 사진을 못 불러왔어요",
};

export type UiText = Record<keyof typeof KO, string>;

export const UI_TEXT: Record<Lang, UiText> = {
  ko: KO,
  en: {
    brand: "Little Explorers",
    navLabel: "Main menu", navCoast: "Coast Map", navWords: "Sea Words", navManners: "Rules & Info", langLabel: "Choose language",
    heroPre: "The Little Explorers’", heroTitle1: "Jeju Sea", heroTitle2: "Code Quest",
    heroLead: "Travel around Jeju’s ports, harbors and beaches, crack the codes, and discover the Jeju-language sea words used by haenyeo divers.",
    btnMap: "Open the coast map", btnWords: "See today’s sea word",
    crewTitle: "Meet the Little Explorers", crewSub: "Tap a friend to hear a Jeju greeting", crewListen: "hear greeting",
    koOnlyNote: "Names and Jeju words that can’t be translated are written as they sound, with the Korean beside them.",
    sec1Label: "Feature 1", sec1Title: "151 Coastal Spots in 4 Areas", sec1Desc: "Pick the east, west, south or north sea and explore ports, harbors, beaches and coastal sights on the map and cards.",
    mapNote: "The map is a simplified drawing", tapHint: "Tap for details", wordHere: "Sea word here", wordLink: "See word card ›",
    badge: "Please look, don’t touch", badgeSide: "Workplace & fishery rules ›",
    sec2Label: "Feature 2", sec2Title: "Today’s Sea Word Cards", sec2Desc: "Short cards about Jeju words: meaning, pronunciation, and how haenyeo divers work.",
    meaningLabel: "Meaning", storyLabel: "Haenyeo story", listen: "Listen",
    sec3Label: "Feature 3", sec3Title: "Rules by the Sea",
    r1: "Haenyeo workplaces (bulteok, changing rooms)", r1d: "These are haenyeo workplaces. Please don’t go in.",
    r2: "Village fishing grounds", r2d: "The village tends this sea like a farm. Don’t take any seafood.",
    r3: "Protected & restricted areas", r3d: "If you see a sign, watch from outside.",
    wave: "On rough-wave days, stay away from breakwaters and shore rocks.",
    officialTitle: "Check official info before you go", officialNote: "Ferry times, opening hours and fees change often, so they are not listed here. Please check the official pages below.",
    visitjeju: "Visit Jeju", visitjejuD: "Jeju Tourism Organization · opening, fees, island ferries",
    ferry: "[Ferry company official page]", ferryD: "Ferry schedules & cancellations (link coming soon)",
    khoa: "KHOA Ocean Info", khoaD: "Korea Hydrographic and Oceanographic Agency · tides",
    kma: "KMA Weather", kmaD: "Korea Meteorological Administration · marine weather",
    foot1: "Little Explorers · learning sample", foot2: "Please also check word meanings and rules with official sources",
    missionWord: "mission",
    nearbyTitle: "Nearest place for kids",
    nearbyNote: "Each coast gets its own nearest place, with no repeats. Distances are straight-line on the map; check routes, opening hours and fees on official sites.",
    photoBy: "Photo", noPhoto: "No copyright-free photo yet",
    photoLoading: "Loading photo…", photoError: "Could not reach the server, so no photo",
  },
  ja: {
    brand: "ちびっこ探検隊",
    navLabel: "メインメニュー", navCoast: "海岸マップ", navWords: "海のことば", navManners: "約束・案内", langLabel: "言語を選ぶ",
    heroPre: "ちびっこ探検隊の", heroTitle1: "済州の海", heroTitle2: "暗号解読",
    heroLead: "済州の港や浜辺をめぐって暗号を解くと、海女(ヘニョ)さんたちが使っていた済州語の海のことばが現れます。",
    btnMap: "海岸マップを開く", btnWords: "今日のことばを見る",
    crewTitle: "いっしょに行く探検隊クルー", crewSub: "タップすると済州語であいさつ", crewListen: "あいさつを聞く",
    koOnlyNote: "訳せない名前や済州のことばは、読み方どおりにカタカナで書き、韓国語をそえています。",
    sec1Label: "機能 1", sec1Title: "4エリアの海岸151選", sec1Desc: "東・西・南・北の海を選んで、港や浜辺、海岸の名所を地図とカードで探そう。",
    mapNote: "地図は位置をかんたんに表した絵です", tapHint: "タップで詳しく", wordHere: "ここの海のことば", wordLink: "ことばカードへ ›",
    badge: "見るだけにしてください", badgeSide: "作業場・漁場の案内 ›",
    sec2Label: "機能 2", sec2Title: "今日の海のことばカード", sec2Desc: "場所にちなむ済州語の意味・発音・海女さんの仕事の話を短く読もう。",
    meaningLabel: "意味", storyLabel: "海女さんの話", listen: "聞く",
    sec3Label: "機能 3", sec3Title: "海での約束",
    r1: "海女の作業場(ブルトク・更衣所)", r1d: "海女さんの仕事場です。入らないでね。",
    r2: "村の漁場", r2d: "村が育てる海の畑です。海産物をとらないでね。",
    r3: "保護区域・立入禁止", r3d: "標識があれば外から見よう。",
    wave: "波が高い日は防波堤や磯に近づかないでね。",
    officialTitle: "出かける前に公式案内を確認", officialNote: "船の時刻・開放時間・料金はよく変わるので、ここには載せていません。下の公式ページで確認してね。",
    visitjeju: "Visit Jeju", visitjejuD: "済州観光公社・開放・料金・離島の船",
    ferry: "[船会社の公式ページ]", ferryD: "牛島など離島の運航時間・欠航(準備中)",
    khoa: "バダヌリ海洋情報", khoaD: "韓国国立海洋調査院・潮汐予報",
    kma: "韓国気象庁", kmaD: "海の天気・波浪警報",
    foot1: "ちびっこ探検隊・学習用サンプル", foot2: "ことばの意味と約束は公式案内でも確認してね",
    missionWord: "ミッション",
    nearbyTitle: "いちばん近い子ども向けスポット",
    nearbyNote: "海岸ごとに重ならないよう、いちばん近い1か所を選びました。距離は地図上の直線距離です。行き方・営業時間・料金は公式案内で確認してね。",
    photoBy: "写真", noPhoto: "著作権フリーの写真はまだありません",
    photoLoading: "写真を読み込み中です", photoError: "サーバーにつながらず、写真を読み込めませんでした",
  },
  zh: {
    brand: "小小探險隊",
    navLabel: "主選單", navCoast: "海岸地圖", navWords: "海洋詞語", navManners: "守則與資訊", langLabel: "選擇語言",
    heroPre: "小小探險隊的", heroTitle1: "濟州海洋", heroTitle2: "密碼解謎",
    heroLead: "走訪濟州的漁港、港口與海灘，解開密碼，就能發現海女們使用的濟州話海洋詞語。",
    btnMap: "打開海岸地圖", btnWords: "看今日詞語",
    crewTitle: "同行的小小探險隊", crewSub: "點一下聽濟州話問候", crewListen: "聽問候",
    koOnlyNote: "無法翻譯的名稱和濟州話依發音以羅馬字標示，並附上韓文。",
    sec1Label: "功能 1", sec1Title: "四大區域海岸151選", sec1Desc: "選擇東、西、南、北的海，用地圖和卡片探索漁港、港口、海灘與海岸景點。",
    mapNote: "地圖為簡化示意圖", tapHint: "點選看詳情", wordHere: "此地的海洋詞語", wordLink: "看詞語卡 ›",
    badge: "請只用眼睛欣賞", badgeSide: "作業場與漁場說明 ›",
    sec2Label: "功能 2", sec2Title: "今日海洋詞語卡", sec2Desc: "簡短閱讀濟州話詞語的意思、發音與海女工作的故事。",
    meaningLabel: "意思", storyLabel: "海女的故事", listen: "聆聽",
    sec3Label: "功能 3", sec3Title: "海邊守則",
    r1: "海女作業場（火爐石圍、更衣室）", r1d: "這是海女的工作場所，請不要進入。",
    r2: "村莊漁場", r2d: "這是村莊照顧的海中田地，請不要採集海產。",
    r3: "保護區・禁止進入", r3d: "看到告示牌就在外面觀看。",
    wave: "浪大的日子不要靠近防波堤和海邊岩石。",
    officialTitle: "出發前請確認官方資訊", officialNote: "船班時間、開放時間與費用經常變動，因此不在此列出，請到下方官方網站確認。",
    visitjeju: "Visit Jeju", visitjejuD: "濟州觀光公社・開放、費用、離島渡輪",
    ferry: "[船公司官方網站]", ferryD: "牛島等離島船班時間・停航（準備中）",
    khoa: "韓國海洋資訊 (Badanuri)", khoaD: "韓國國立海洋調查院・潮汐預報",
    kma: "韓國氣象廳", kmaD: "海上天氣・風浪特報",
    foot1: "小小探險隊・學習用範例", foot2: "詞語意思與守則請一併參考官方資訊",
    missionWord: "任務",
    nearbyTitle: "最近的兒童好去處",
    nearbyNote: "每段海岸各選一個最近、且不重複的地點。距離為地圖上的直線距離；路線、營業時間和費用請查看官方資訊。",
    photoBy: "照片", noPhoto: "尚未找到無版權照片",
    photoLoading: "照片載入中", photoError: "無法連線到伺服器，照片載入失敗",
  },
};

/** 권역 이름: [탭 글자, 권역 이름, 설명] */
export const REGION_TEXT: Record<RegionKey, Record<Lang, [string, string, string]>> = {
  north: { ko: ["북쪽", "북쪽 해안", "제주시 쪽 바다"], en: ["North", "North coast", "The sea by Jeju City"], ja: ["北", "北海岸", "済州市側の海"], zh: ["北", "北海岸", "濟州市一帶的海"] },
  east: { ko: ["동쪽", "동쪽 해안", "구좌 · 성산 · 우도 · 표선 쪽 바다"], en: ["East", "East coast", "Gujwa · Seongsan · Udo · Pyoseon"], ja: ["東", "東海岸", "旧左・城山・牛島・表善の海"], zh: ["東", "東海岸", "舊左、城山、牛島、表善一帶"] },
  south: { ko: ["남쪽", "남쪽 해안", "서귀포 · 중문 · 안덕 쪽 바다"], en: ["South", "South coast", "Seogwipo · Jungmun · Andeok"], ja: ["南", "南海岸", "西帰浦・中文・安徳の海"], zh: ["南", "南海岸", "西歸浦、中文、安德一帶"] },
  west: { ko: ["서쪽", "서쪽 해안", "애월 · 한림 · 한경 · 대정 쪽 바다"], en: ["West", "West coast", "Aewol · Hallim · Hangyeong · Daejeong"], ja: ["西", "西海岸", "涯月・翰林・翰京・大静の海"], zh: ["西", "西海岸", "涯月、翰林、翰京、大靜一帶"] },
};

export const KIND_TEXT: Record<SpotKind, Localized> = {
  beach: { ko: "해변", en: "Beach", ja: "ビーチ", zh: "海灘" },
  sight: { ko: "명소", en: "Sight", ja: "名所", zh: "景點" },
  port: { ko: "포구 · 항", en: "Port", ja: "港", zh: "漁港" },
  island: { ko: "섬", en: "Island", ja: "島", zh: "島嶼" },
};

/**
 * 크루 소개. name 은 그 언어로 '소리 나는 대로' 적은 이름(뜻 번역이 아님),
 * sub 는 이름 옆에 작게 붙이는 원래 한국어 이름입니다(한국어 화면에서는 비움).
 */
export interface CrewLine {
  name: string;
  sub: string;
  role: string;
  quote: string;
}

export const CREW_TEXT: Record<Lang, Record<CrewId, CrewLine>> = {
  ko: {
    tewagi: { name: "테왁이", sub: "", role: "대장 · 동쪽 해안", quote: "“혼저 옵서예!”" },
    gujaengi: { name: "구쟁이", sub: "", role: "암호 해독 · 서쪽 해안", quote: "“○△ 는 바당!”" },
    sungsungi: { name: "숭숭이", sub: "", role: "지도 담당 · 북쪽 해안", quote: "“길은 내가 알아!”" },
    sumbi: { name: "숨비", sub: "", role: "신호 담당 · 남쪽 해안", quote: "“휘— 모여라!”" },
  },
  en: {
    tewagi: { name: "Tewagi", sub: "테왁이", role: "Leader · East coast", quote: "“Honjeo opseoye! (Welcome!)”" },
    gujaengi: { name: "Gujaengi", sub: "구쟁이", role: "Codebreaker · West coast", quote: "“○△ means badang — sea!”" },
    sungsungi: { name: "Sungsungi", sub: "숭숭이", role: "Map keeper · North coast", quote: "“I know the way!”" },
    sumbi: { name: "Sumbi", sub: "숨비", role: "Signaler · South coast", quote: "“Whee— gather round!”" },
  },
  ja: {
    tewagi: { name: "テワギ", sub: "테왁이", role: "隊長・東海岸", quote: "「ホンジョ オプソエ!(ようこそ!)」" },
    gujaengi: { name: "クジェンイ", sub: "구쟁이", role: "暗号解読・西海岸", quote: "「○△はバダン(海)!」" },
    sungsungi: { name: "スンスンイ", sub: "숭숭이", role: "地図係・北海岸", quote: "「道はまかせて!」" },
    sumbi: { name: "スムビ", sub: "숨비", role: "合図係・南海岸", quote: "「ヒュー、集まれ!」" },
  },
  zh: {
    tewagi: { name: "特瓦吉", sub: "테왁이", role: "隊長・東海岸", quote: "「Honjeo opseoye！（歡迎！）」" },
    gujaengi: { name: "古爭伊", sub: "구쟁이", role: "解碼員・西海岸", quote: "「○△ 就是 badang（海）！」" },
    sungsungi: { name: "松松伊", sub: "숭숭이", role: "地圖員・北海岸", quote: "「路我最熟！」" },
    sumbi: { name: "孫比", sub: "숨비", role: "信號員・南海岸", quote: "「咻——集合囉！」" },
  },
};
