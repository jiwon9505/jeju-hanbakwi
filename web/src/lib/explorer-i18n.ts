// 첫 화면 문구 — 한국어 · 영어 · 일본어 · 중국어(번체). (번역 검수 전)
// 번역할 수 없는 고유 이름·제주어는 explorer-data.ts 에서 소리 나는 대로 적습니다.
import type { CrewId, Lang, Localized, RegionKey, SpotKind, StoryId } from "./explorer-types";

export const LANG_OPTIONS: { code: Lang; label: string }[] = [
  { code: "ko", label: "한국어" },
  { code: "en", label: "EN" },
  { code: "ja", label: "日本語" },
  { code: "zh", label: "中文" },
];

const KO = {
  // sec1~4Label 의 숫자는 화면에 나오는 순서: 1 해안 → 2 낱말 → 3 바닷속 친구 → 4 지킬 것 · 안내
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
  videoOpen: "해녀 삼춘 영상 보기", videoClose: "영상 닫기", videoLabel: "해녀 삼춘 그림 영상",
  videoPlay: "재생", videoPause: "일시정지", videoReplay: "처음부터 다시 보기", videoPrev: "앞 장면", videoNext: "다음 장면",
  videoShot: "장면", videoReadAloud: "자막 읽어 주기", videoKeys: "스페이스: 재생 · 멈춤, ← →: 장면 넘기기, Esc: 닫기",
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
  navSea: "바닷속 친구",
  sec4Label: "핵심 구성 4", sec4Title: "바닷속 친구 달력",
  sec4Desc: "마을어장 바닷속에는 동 · 서 · 남 · 북, 봄 · 여름 · 가을 · 겨울마다 어떤 친구가 얼마나 살까요? 진짜 조사 자료로 살펴봐요.",
  seaGlance: "한눈에 보기", seaGlanceNote: "동그라미가 클수록 ㎡당 생물량이 많아요. 안의 숫자는 출현종 수예요. 줄을 누르면 그 바다를 자세히 봐요.",
  seaSpecies: "출현종", seaSpeciesUnit: "종", seaDensity: "㎡당 개체수", seaDensityUnit: "마리",
  seaBiomass: "㎡당 생물량", seaNoDensity: "해조류는 개체수 자료가 없어요", seaTop: "이 계절 대표 친구", seaCatch: "수산물", seaCatchNote: "🧺 표시는 해녀가 따거나 잡는 수산물이에요.",
  seaFish: "이 바다에서 잡히는 물고기", seaFishMeta: "수협 위판 {days}일 · {count}종", seaFishNote: "🐟 물고기는 마을어장 조사에 없어서, 그 바다 수협(제주시 · 추자 · 성산포 · 서귀포 · 한림 · 모슬포)에 최근 1년 올라온 물고기로 골랐어요.", seaFishSource: "물고기 자료: 해양수산부 위판장별 어종별 위탁판매 집계 (공공데이터포털)",
  seaSamples: "조사", seaTimes: "번", seaFew: "조사가 적어요", seaNoData: "이 계절엔 조사 자료가 없어요",
  seaLoading: "바닷속 친구들을 불러오는 중이에요", seaError: "서버에 연결하지 못해 조사 자료를 못 불러왔어요",
  seaSource: "자료: 제주특별자치도 해양수산연구원 마을어장 생태환경 조사 (공공데이터포털)",
  seaMethod: "생물량 · 개체수는 조사 한 번의 평균이에요. 출현종 수는 조사가 많을수록 커져요. 대표 친구는 그 바다 · 계절에 유난히 많이 보인 생물이고, 한 바다 안에서 계절끼리 겹치지 않게 골랐어요. 위치를 알 수 없는 '용운' 정점은 뺐어요.",
  seaKoNames: "",
  introHello: "혼저 옵서예! 나는 꼬마 탐험대원 바당이야. 같이 제주 바다 탐험 갈래?",
  introStart: "탐험 시작", introKidLabel: "바당이 — 눌러서 탐험 시작", introHint: "바당이를 눌러도 시작해요",
  musicLabel: "배경음악", musicOn: "배경음악 켜기", musicOff: "배경음악 끄기",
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
    videoOpen: "Watch the haenyeo video", videoClose: "Close video", videoLabel: "Haenyeo picture video",
    videoPlay: "Play", videoPause: "Pause", videoReplay: "Watch again from the start", videoPrev: "Previous scene", videoNext: "Next scene",
    videoShot: "Scene", videoReadAloud: "Read captions aloud", videoKeys: "Space: play/pause, ← →: change scene, Esc: close",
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
    navSea: "Sea friends",
    sec4Label: "Feature 4", sec4Title: "Sea friends calendar",
    sec4Desc: "Who lives in Jeju's village fishing grounds, and how many — east, west, south and north, in every season? Let's look at real survey data.",
    seaGlance: "At a glance", seaGlanceNote: "Bigger circle = more living weight per ㎡. The number inside is how many species were found. Tap a row to look closer.",
    seaSpecies: "Species", seaSpeciesUnit: "", seaDensity: "Animals per ㎡", seaDensityUnit: "",
    seaBiomass: "Weight per ㎡", seaNoDensity: "No head count for seaweed", seaTop: "Signature friends this season", seaCatch: "Seafood", seaCatchNote: "🧺 marks seafood that haenyeo divers harvest.",
    seaFish: "Fish caught in this sea", seaFishMeta: "{days} market days · {count} kinds", seaFishNote: "🐟 The village survey has no fish, so these come from fish sold at that sea's fishery co-op markets over the last year.", seaFishSource: "Fish data: Ministry of Oceans and Fisheries, auction sales by market and species (data.go.kr)",
    seaSamples: "Surveys", seaTimes: "", seaFew: "Few surveys", seaNoData: "No survey this season",
    seaLoading: "Calling our sea friends…", seaError: "Could not reach the server, so no survey data",
    seaSource: "Data: Jeju Marine and Fisheries Research Institute, village fishing ground survey (data.go.kr)",
    seaMethod: "Weight and head count are averages per survey. Species counts grow with more surveys. Signature friends are the ones seen unusually often in that sea and season, with no repeats between seasons. One station ('Yongun') was left out because its location is unknown.",
    seaKoNames: "Living things are named in Korean only.",
    introHello: "Honjeo opseoye! (Welcome!) I’m Badang, a Little Explorer. Shall we explore Jeju’s sea together?",
    introStart: "Start exploring", introKidLabel: "Badang — tap to start exploring", introHint: "You can tap Badang to start, too",
    musicLabel: "Background music", musicOn: "Turn music on", musicOff: "Turn music off",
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
    videoOpen: "海女さんの動画を見る", videoClose: "動画を閉じる", videoLabel: "海女さんの絵の動画",
    videoPlay: "再生", videoPause: "一時停止", videoReplay: "最初からもう一度見る", videoPrev: "前の場面", videoNext: "次の場面",
    videoShot: "場面", videoReadAloud: "字幕を読み上げる", videoKeys: "スペース: 再生・停止、← →: 場面を変える、Esc: 閉じる",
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
    navSea: "海の中の友だち",
    sec4Label: "機能 4", sec4Title: "海の中の友だちカレンダー",
    sec4Desc: "村の漁場の海の中には、東・西・南・北、春・夏・秋・冬ごとに、どんな友だちがどれくらいいるのかな？本当の調査データで見てみよう。",
    seaGlance: "ひと目で見る", seaGlanceNote: "丸が大きいほど㎡あたりの重さが多いよ。中の数字は見つかった種の数。行を押すとくわしく見られるよ。",
    seaSpecies: "出現種", seaSpeciesUnit: "種", seaDensity: "㎡あたりの数", seaDensityUnit: "匹",
    seaBiomass: "㎡あたりの重さ", seaNoDensity: "海藻は数のデータがありません", seaTop: "この季節の代表の友だち", seaCatch: "水産物", seaCatchNote: "🧺 は海女さんがとる水産物です。",
    seaFish: "この海でとれる魚", seaFishMeta: "水協のせり {days}日 · {count}種", seaFishNote: "🐟 村の漁場の調査には魚がないので、その海の水協に最近1年あがった魚から選びました。", seaFishSource: "魚の資料：海洋水産部 せり場別・魚種別 委託販売集計（公共データポータル）",
    seaSamples: "調査", seaTimes: "回", seaFew: "調査が少ないよ", seaNoData: "この季節は調査データがありません",
    seaLoading: "海の友だちを呼んでいます", seaError: "サーバーにつながらず、調査データを読み込めませんでした",
    seaSource: "資料：済州特別自治道 海洋水産研究院 村の漁場 生態環境調査（公共データポータル）",
    seaMethod: "重さと数は1回の調査の平均です。種の数は調査が多いほど大きくなります。代表の友だちはその海・季節に特に多く見られた生き物で、季節どうしで重ならないように選びました。場所がわからない「ヨンウン」地点は除きました。",
    seaKoNames: "生き物の名前は韓国語だけで書いています。",
    introHello: "ホンジョ オプソイェ！（ようこそ！）ぼくはちびっこ探検隊のパダン。いっしょに済州の海を探検しよう！",
    introStart: "探検スタート", introKidLabel: "パダン — 押すと探検スタート", introHint: "パダンを押してもスタートできるよ",
    musicLabel: "BGM", musicOn: "BGMをつける", musicOff: "BGMを消す",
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
    videoOpen: "觀看海女影片", videoClose: "關閉影片", videoLabel: "海女圖畫影片",
    videoPlay: "播放", videoPause: "暫停", videoReplay: "從頭再看一次", videoPrev: "上一個場景", videoNext: "下一個場景",
    videoShot: "場景", videoReadAloud: "朗讀字幕", videoKeys: "空白鍵：播放・暫停，← →：切換場景，Esc：關閉",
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
    navSea: "海裡的朋友",
    sec4Label: "功能 4", sec4Title: "海裡的朋友月曆",
    sec4Desc: "村落漁場的海裡，東、西、南、北，春、夏、秋、冬各有哪些朋友、有多少呢？用真正的調查資料來看看吧。",
    seaGlance: "一眼看懂", seaGlanceNote: "圓圈越大，每平方公尺的生物量越多。裡面的數字是出現的物種數。點一列可以看詳細。",
    seaSpecies: "出現物種", seaSpeciesUnit: "種", seaDensity: "每㎡個體數", seaDensityUnit: "隻",
    seaBiomass: "每㎡生物量", seaNoDensity: "海藻沒有個體數資料", seaTop: "這個季節的代表朋友", seaCatch: "水產", seaCatchNote: "🧺 表示海女採集的水產。",
    seaFish: "這片海捕到的魚", seaFishMeta: "水協拍賣 {days}天 · {count}種", seaFishNote: "🐟 村落漁場調查沒有魚類，所以從該海域水協最近一年拍賣的魚中挑選。", seaFishSource: "魚類資料：海洋水產部 各拍賣場各魚種委託銷售統計（公共資料入口網）",
    seaSamples: "調查", seaTimes: "次", seaFew: "調查較少", seaNoData: "這個季節沒有調查資料",
    seaLoading: "正在呼叫海裡的朋友", seaError: "無法連線到伺服器，調查資料載入失敗",
    seaSource: "資料：濟州特別自治道海洋水產研究院 村落漁場生態環境調查（公共資料入口網）",
    seaMethod: "生物量和個體數是每次調查的平均。物種數會隨調查次數增加。代表朋友是在該海域與季節特別常見的生物，各季節之間不重複。位置不明的「Yongun」測點已排除。",
    seaKoNames: "生物名稱只以韓文標示。",
    introHello: "Honjeo opseoye！（歡迎！）我是小小探險隊員 Badang。一起去探險濟州的海吧！",
    introStart: "開始探險", introKidLabel: "Badang — 點一下開始探險", introHint: "點 Badang 也可以開始喔",
    musicLabel: "背景音樂", musicOn: "開啟背景音樂", musicOff: "關閉背景音樂",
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

// ---------- 핵심 구성 4: 바닷속 친구 달력 ----------
export const TAXON_TEXT: Record<"benthos" | "seaweed", { icon: string; name: Localized; hint: Localized }> = {
  benthos: {
    icon: "🐚",
    name: { ko: "수산 생물", en: "Sea creatures", ja: "海の生き物", zh: "海洋生物" },
    hint: { ko: "소라 · 성게 · 고둥처럼 바닥에 사는 친구 (저서동물)", en: "Bottom dwellers like turban shells and sea urchins", ja: "サザエ・ウニ・巻き貝など海の底にすむ仲間", zh: "像海螺、海膽這樣住在海底的朋友" },
  },
  seaweed: {
    icon: "🌿",
    name: { ko: "해조류", en: "Seaweed", ja: "海藻", zh: "海藻" },
    hint: { ko: "감태 · 모자반처럼 바닷속 숲을 만드는 친구", en: "Kelp and other seaweeds that make underwater forests", ja: "カジメ・ホンダワラなど海の森をつくる仲間", zh: "像昆布、馬尾藻這樣組成海中森林的朋友" },
  },
};

export const SEASON_TEXT: Record<"spring" | "summer" | "autumn" | "winter", { icon: string; name: Localized }> = {
  spring: { icon: "🌸", name: { ko: "봄", en: "Spring", ja: "春", zh: "春" } },
  summer: { icon: "☀️", name: { ko: "여름", en: "Summer", ja: "夏", zh: "夏" } },
  autumn: { icon: "🍁", name: { ko: "가을", en: "Autumn", ja: "秋", zh: "秋" } },
  winter: { icon: "❄️", name: { ko: "겨울", en: "Winter", ja: "冬", zh: "冬" } },
};

// ---------- 핵심 구성 2: 해녀 삼춘 그림 영상 자막 ----------
/**
 * 영상 한 편 = 자막 줄 수만큼의 장면(컷). 줄 순서가 그림 장면 순서입니다.
 * 자막은 그림에 보이는 것을 그대로 말해서, 화면 읽기 프로그램 사용자에게 장면 설명도 됩니다.
 */
export const STORY_CAPTIONS: Record<StoryId, Record<Lang, string[]>> = {
  bulteok: {
    ko: [
      "차가운 바다에서 해녀 삼춘이 올라와요. 부르르, 추워요!",
      "바람을 막는 둥근 돌담 안에 모닥불을 피워요.",
      "불을 쬐며 삼춘들끼리 오늘 바다 이야기를 나눠요.",
      "몸이 따뜻해지면 다시 힘이 나요. 여기가 불턱이에요!",
    ],
    en: [
      "A haenyeo comes up out of the cold sea. Brrr, so cold!",
      "Inside a round stone wall that blocks the wind, she lights a fire.",
      "Warming by the fire, the haenyeo talk about the sea today.",
      "Once warm, they feel strong again. This place is a bulteok!",
    ],
    ja: [
      "冷たい海から海女さんが上がってきたよ。ブルブル、寒い!",
      "風をさえぎる丸い石垣の中で、たき火をおこすよ。",
      "火にあたりながら、今日の海のことを話し合うよ。",
      "体が温まると、また元気が出るね。ここがプルトクだよ!",
    ],
    zh: [
      "海女從冰冷的海裡上來了。哆嗦哆嗦，好冷！",
      "在擋風的圓形石牆裡，生起一堆火。",
      "大家一邊烤火，一邊聊今天的海。",
      "身體暖和了，又有力氣了。這裡就是 bulteok！",
    ],
  },
  tewak: {
    ko: [
      "해녀 삼춘의 둥근 뜸, 주황색 테왁이에요.",
      "테왁을 꼭 안고 물 위에 둥둥 떠서 숨을 골라요.",
      "딴 해산물은 테왁 아래 그물 자루, 망사리에 쏙!",
      "옛날에는 박을 말려서 테왁을 만들었대요.",
    ],
    en: [
      "This round orange float is the haenyeo’s tewak.",
      "Hugging the tewak, she bobs on the water and catches her breath.",
      "Seafood goes into the net bag under the tewak — the mangsari!",
      "Long ago, people dried gourds to make a tewak.",
    ],
    ja: [
      "海女さんの丸い浮き、オレンジ色のテワクだよ。",
      "テワクをぎゅっと抱いて水にぷかぷか浮かび、息を整えるよ。",
      "とった海の幸は、テワクの下の網の袋マンサリにポン!",
      "昔はひょうたんを干してテワクを作ったんだって。",
    ],
    zh: [
      "這是海女圓圓的橘色浮球 tewak。",
      "緊緊抱著 tewak，在水面上漂浮，調整呼吸。",
      "採到的海產放進 tewak 下面的網袋 mangsari！",
      "聽說以前是把葫蘆曬乾做成 tewak。",
    ],
  },
  gujaengi: {
    ko: [
      "숨을 꾹 참고, 바닷속으로 쏙 들어가요.",
      "바위 틈에서 뿔 달린 구쟁기를 찾았어요!",
      "구쟁기를 망사리에 살짝 담아요.",
      "물 위로 올라와 휘— 숨비소리를 내요.",
    ],
    en: [
      "Holding her breath, she dives down into the sea.",
      "Between the rocks — she finds a spiky gujaengi shell!",
      "She gently puts the gujaengi into her mangsari net bag.",
      "Back at the surface, she whistles “hwee—”: the sumbisori.",
    ],
    ja: [
      "息をぐっと止めて、海の中へすっともぐるよ。",
      "岩のすき間で、角のあるクジェンギを見つけた!",
      "クジェンギをマンサリにそっと入れるよ。",
      "水の上に出て「ヒュー」とスムビソリを出すよ。",
    ],
    zh: [
      "屏住呼吸，咻地潛進海裡。",
      "在岩縫裡找到長著角的 gujaengi！",
      "把 gujaengi 輕輕放進網袋 mangsari。",
      "浮出水面，發出「咻——」的 sumbisori。",
    ],
  },
  muljil: {
    ko: [
      "아침 바다, 해녀 삼춘들이 테왁을 들고 함께 나가요.",
      "여럿이 서로 보이는 곳에 둥둥 떠서 물질을 시작해요.",
      "숨이 긴 삼춘은 깊은 곳, 처음 배우는 해녀는 얕은 곳에서 해요.",
      "망사리 가득! 딴 것을 나누며 마을 바다를 함께 가꿔요.",
    ],
    en: [
      "In the morning, the haenyeo carry their tewak and head out together.",
      "They float where they can see each other and start their muljil.",
      "Long-breath divers go deep; beginners stay in the shallows.",
      "A full mangsari! They share the catch and care for the village sea.",
    ],
    ja: [
      "朝の海、海女さんたちがテワクを持っていっしょに出かけるよ。",
      "おたがいが見えるところにぷかぷか浮かんで、ムルチルを始めるよ。",
      "息の長い海女さんは深いところ、習いはじめの海女さんは浅いところで。",
      "マンサリいっぱい!分け合いながら、村の海をいっしょに守るよ。",
    ],
    zh: [
      "早晨的海邊，海女們帶著 tewak 一起出發。",
      "大家漂在看得見彼此的地方，開始 muljil。",
      "憋氣久的海女潛到深處，剛學的海女留在淺處。",
      "mangsari 裝得滿滿的！大家分享收穫，一起守護村莊的海。",
    ],
  },
};
