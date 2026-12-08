// 꼬마 탐험대 첫 화면의 임시 자료.
// 한국어 소개글은 api/data/sample_spots.json(샘플 관광지)에서 옮겼고, 영어·일본어·중국어는 번역했습니다(검수 전).
// 이름·지역처럼 번역할 수 없는 말은 소리 나는 대로 적습니다: 영어·중국어는 로마자, 일본어는 가타카나.
// 배편 시간·요금처럼 자주 바뀌는 정보는 지어내지 않고 공식 페이지 링크로만 안내합니다.
// 서버(api)에 해안 명소 주소가 생기면 이 파일 대신 lib/api.ts 로 불러옵니다.
import type { CrewId, Lang, Localized, RegionKey, SeaWord, Spot, StoryId } from "./explorer-types";

/** 고유 이름: 한국어 · 로마자 · 가타카나. 중국어 화면은 로마자를 씁니다. */
function sound(ko: string, roman: string, kana: string): Localized {
  return { ko, en: roman, ja: kana, zh: roman };
}

/** 권역 탭 순서: 동 → 서 → 남 → 북 */
export const REGION_ORDER: RegionKey[] = ["east", "west", "south", "north"];

export const SPOTS: Record<RegionKey, Spot[]> = {
  north: [
    {
      name: sound("이호테우해수욕장", "Iho Tewoo Beach", "イホテウ海水浴場"), kind: "beach",
      area: sound("제주시 이호일동", "Iho 1-dong, Jeju-si", "チェジュ市 イホ1洞"), x: 118, y: 28,
      overview: {
        ko: "빨간색과 흰색 말 모양 등대로 알려진 해변입니다. 해 질 무렵 노을 사진을 찍으러 많이 찾습니다.",
        en: "A beach known for its red and white horse-shaped lighthouses. Many people come at sunset to take photos.",
        ja: "赤と白の馬の形の灯台で知られる浜辺です。夕方には夕焼けの写真を撮りに多くの人が訪れます。",
        zh: "以紅白兩色馬形燈塔聞名的海灘。傍晚有很多人來拍夕陽。",
      },
    },
    {
      name: sound("도두봉", "Dodubong Peak", "トドゥボン"), kind: "sight",
      area: sound("제주시 도두일동", "Dodu 1-dong, Jeju-si", "チェジュ市 トドゥ1洞"), x: 134, y: 22,
      overview: {
        ko: "공항 옆 바닷가에 있는 낮은 오름입니다. 10분이면 올라 비행기가 뜨고 내리는 모습과 바다 전망을 볼 수 있습니다.",
        en: "A low hill (oreum) by the sea next to the airport. Climb up in about 10 minutes to watch planes take off and land over the sea.",
        ja: "空港のそばの海辺にある低いオルム(小さな山)です。10分ほどで登れ、飛行機の離着陸と海が見えます。",
        zh: "機場旁海邊的低矮小山（oreum）。約10分鐘就能登頂，看飛機起降和大海。",
      },
    },
    {
      name: sound("용두암", "Yongduam Rock", "ヨンドゥアム"), kind: "sight",
      area: sound("제주시 용담이동", "Yongdam 2-dong, Jeju-si", "チェジュ市 ヨンダム2洞"), x: 152, y: 20,
      overview: {
        ko: "용이 머리를 든 모양의 바위입니다. 공항에서 가까워 여행 첫날이나 마지막 날 잠깐 들르기 좋습니다.",
        en: "A rock shaped like a dragon raising its head. It is close to the airport, so it is an easy stop on your first or last day.",
        ja: "竜が頭をもたげたような形の岩です。空港に近いので、旅の初日や最終日に立ち寄りやすい場所です。",
        zh: "形狀像龍抬頭的岩石。離機場很近，適合在旅行第一天或最後一天順路看看。",
      },
    },
    {
      name: sound("함덕해수욕장", "Hamdeok Beach", "ハムドク海水浴場"), kind: "beach",
      area: sound("제주시 조천읍", "Jocheon-eup, Jeju-si", "チェジュ市 チョチョン邑"), x: 206, y: 24,
      overview: {
        ko: "맑고 얕은 바다와 서우봉 산책로가 이어지는 해변입니다. 해변 앞에 카페가 많아 쉬어 가기 좋습니다.",
        en: "A beach with clear, shallow water and a walking trail up Seoubong. Lots of cafés by the beach for a rest.",
        ja: "澄んだ浅い海とソウボンの散歩道が続く浜辺です。浜辺の前にカフェが多く、ひと休みにぴったりです。",
        zh: "海水清澈又淺，還連著Seoubong散步道的海灘。海邊咖啡店很多，適合休息。",
      },
    },
    {
      name: sound("도두항", "Dodu Port", "トドゥ港"), kind: "port",
      area: sound("제주시 도두일동", "Dodu 1-dong, Jeju-si", "チェジュ市 トドゥ1洞"), x: 140, y: 26,
      overview: {
        ko: "제주공항과 가까운 작은 포구입니다. 방파제 너머로 바다와 비행기가 오가는 풍경을 함께 볼 수 있습니다.",
        en: "A small harbor close to Jeju Airport. Watch both the sea and planes flying overhead from the breakwater.",
        ja: "済州空港に近い小さな港です。防波堤の向こうに海と飛行機が行き交う景色を一緒に見られます。",
        zh: "靠近濟州機場的小漁港。在防波堤旁可以同時欣賞大海與飛機起降的風景。",
      },
    },
  ],
  east: [
    {
      name: sound("월정리해변", "Woljeong-ri Beach", "ウォルジョンリ海辺"), kind: "beach",
      area: sound("제주시 구좌읍", "Gujwa-eup, Jeju-si", "チェジュ市 クジャ邑"), x: 262, y: 40,
      overview: {
        ko: "밝은 물빛과 해변 카페 거리로 알려진 곳입니다. 바다를 보며 쉬고 해안도로를 따라 달려 보기 좋습니다.",
        en: "Known for its bright water and beachside cafés. Relax by the sea and ride along the coastal road.",
        ja: "明るい水の色と浜辺のカフェ通りで知られる場所です。海を見ながら休み、海岸道路を走るのも楽しいです。",
        zh: "以明亮的海水顏色和海邊咖啡街聞名。可以看海休息，也適合沿著海岸道路兜風。",
      },
    },
    {
      name: sound("우도", "Udo Island", "ウド"), kind: "island",
      area: sound("제주시 우도면", "Udo-myeon, Jeju-si", "チェジュ市 ウド面"), x: 324, y: 40, word: "구쟁기", mission: "테왁",
      overview: {
        ko: "성산항에서 배를 타고 들어가는 섬입니다. 해안도로를 한 바퀴 돌며 하얀 해변과 등대를 둘러봅니다. 배편은 공식 안내에서 확인하세요.",
        en: "An island you reach by boat from Seongsan Port. Go around the coastal road to see white beaches and a lighthouse. Check ferries on the official site.",
        ja: "ソンサン港から船で渡る島です。海岸道路を一周して白い浜辺や灯台を見て回ります。船の時刻は公式案内で確認してね。",
        zh: "從Seongsan港搭船前往的島。沿海岸道路繞一圈，看白色海灘和燈塔。船班請查看官方資訊。",
      },
    },
    {
      name: sound("성산일출봉", "Seongsan Ilchulbong", "ソンサン・イルチュルボン"), kind: "sight",
      area: sound("서귀포시 성산읍", "Seongsan-eup, Seogwipo-si", "ソギポ市 ソンサン邑"), x: 305, y: 75, word: "테왁", mission: "물질",
      overview: {
        ko: "바다 위로 솟은 분화구에 올라 일출을 보는 제주의 대표 명소입니다. 정상까지 계단길로 30분쯤 걸리며 유네스코 세계자연유산입니다.",
        en: "Jeju's famous crater rising from the sea, where people climb to see the sunrise. About 30 minutes of stairs to the top. It is a UNESCO World Natural Heritage site.",
        ja: "海からそびえる火口に登って日の出を見る、済州を代表する名所です。頂上まで階段で約30分。ユネスコ世界自然遺産です。",
        zh: "登上聳立於海面的火山口看日出，是濟州的代表景點。走階梯約30分鐘到頂，是聯合國教科文組織世界自然遺產。",
      },
    },
    {
      name: sound("섭지코지", "Seopjikoji", "ソプチコジ"), kind: "sight",
      area: sound("서귀포시 성산읍", "Seongsan-eup, Seogwipo-si", "ソギポ市 ソンサン邑"), x: 300, y: 92,
      overview: {
        ko: "바다로 길게 뻗은 해안 언덕을 따라 걷는 산책로입니다. 등대와 성산일출봉이 한눈에 들어와 사진 찍기 좋습니다.",
        en: "A walking path along a hill stretching into the sea. You can see a lighthouse and Seongsan Ilchulbong at once — great for photos.",
        ja: "海に長く突き出た丘を歩く散歩道です。灯台とソンサン・イルチュルボンがひと目で見え、写真にぴったりです。",
        zh: "沿著伸入海中的海岸山丘散步的步道。燈塔和Seongsan Ilchulbong一覽無遺，很適合拍照。",
      },
    },
    {
      name: sound("표선해수욕장", "Pyoseon Beach", "ピョソン海水浴場"), kind: "beach",
      area: sound("서귀포시 표선면", "Pyoseon-myeon, Seogwipo-si", "ソギポ市 ピョソン面"), x: 268, y: 128,
      overview: {
        ko: "썰물 때 둥글고 넓은 모래밭이 드러나는 해변입니다. 물이 얕고 잔잔해 아이와 물놀이하기 좋습니다.",
        en: "At low tide a wide, round sandy beach appears. The water is shallow and calm, good for playing with kids.",
        ja: "引き潮になると丸く広い砂浜が現れる浜辺です。水が浅く穏やかで、子どもと水遊びしやすいです。",
        zh: "退潮時會露出又圓又寬的沙灘。海水淺又平靜，適合和孩子玩水。",
      },
    },
    {
      name: sound("김녕항", "Gimnyeong Port", "キムニョン港"), kind: "port",
      area: sound("제주시 구좌읍", "Gujwa-eup, Jeju-si", "チェジュ市 クジャ邑"), x: 242, y: 34,
      overview: {
        ko: "요트 계류장과 요트학교가 있는 동쪽의 요트 테마 항구입니다. 에메랄드빛 김녕 바다와 하얀 돛단배를 구경하기 좋습니다.",
        en: "A yacht-themed harbor in the east with marinas and a sailing school. Great for watching white sailboats on emerald water.",
        ja: "ヨットハーバーとヨットスクールがある東の港です。エメラルド色の海と白いヨットを眺められます。",
        zh: "位於濟州東部的遊艇主題港口，設有碼頭與帆船學校，適合在翡翠海邊欣賞白色帆船。",
      },
    },
  ],
  south: [
    {
      name: sound("용머리해안", "Yongmeori Coast", "ヨンモリ海岸"), kind: "sight",
      area: sound("서귀포시 안덕면", "Andeok-myeon, Seogwipo-si", "ソギポ市 アンドク面"), x: 78, y: 136,
      overview: {
        ko: "파도가 깎은 층층의 사암 절벽을 따라 걷는 해안입니다. 물때와 날씨에 따라 출입이 제한되니 미리 확인해야 합니다.",
        en: "A coastal walk along layered sandstone cliffs carved by waves. Entry may close depending on tides and weather, so check first.",
        ja: "波が削った層状の砂岩の崖に沿って歩く海岸です。潮や天気によって立ち入りが制限されるので、事前に確認してね。",
        zh: "沿著被海浪侵蝕出層層紋路的砂岩懸崖散步的海岸。依潮汐和天氣可能限制進入，請先確認。",
      },
    },
    {
      name: sound("중문색달해수욕장", "Jungmun Saekdal Beach", "チュンムン・セクタル海水浴場"), kind: "beach",
      area: sound("서귀포시 색달동", "Saekdal-dong, Seogwipo-si", "ソギポ市 セクタル洞"), x: 114, y: 146,
      overview: {
        ko: "여러 색 모래와 높은 파도로 서핑하는 사람이 많은 해변입니다. 중문 관광단지와 가까워 함께 둘러보기 좋습니다.",
        en: "A beach with sand of many colors and big waves, popular with surfers. It is close to the Jungmun tourist area.",
        ja: "いろいろな色の砂と高い波で、サーフィンをする人が多い浜辺です。チュンムン観光団地に近く、一緒に回れます。",
        zh: "沙子有多種顏色、浪又高，衝浪的人很多。離Jungmun旅遊區很近，可以一起逛。",
      },
    },
    {
      name: sound("대포 주상절리대", "Daepo Jusangjeolli Cliff", "テポ・チュサンジョルリ"), kind: "sight",
      area: sound("서귀포시 중문동", "Jungmun-dong, Seogwipo-si", "ソギポ市 チュンムン洞"), x: 142, y: 148,
      overview: {
        ko: "육각형 돌기둥이 병풍처럼 늘어선 해안 절벽입니다. 전망대에서 파도가 기둥에 부딪히는 모습을 볼 수 있습니다.",
        en: "Coastal cliffs of hexagonal stone columns standing like a folding screen. From the viewing deck you can watch waves crash against them.",
        ja: "六角形の石柱が屏風のように並ぶ海岸の崖です。展望台から波が石柱にぶつかる様子が見られます。",
        zh: "六角形石柱像屏風般排列的海岸懸崖。從觀景台可以看到海浪拍打石柱。",
      },
    },
    {
      name: sound("외돌개", "Oedolgae Rock", "ウェドルゲ"), kind: "sight",
      area: sound("서귀포시 서홍동", "Seohong-dong, Seogwipo-si", "ソギポ市 ソホン洞"), x: 172, y: 153,
      overview: {
        ko: "바다 한가운데 홀로 선 바위기둥입니다. 올레길 해안 산책로를 따라 걸으며 절벽과 바다 풍경을 봅니다.",
        en: "A lone rock pillar standing in the sea. Walk the Olle coastal trail to see the cliffs and the sea.",
        ja: "海の中にひとりで立つ岩の柱です。オルレの海岸散歩道を歩きながら崖と海の景色を見ます。",
        zh: "獨自矗立在海中的岩柱。沿著Olle海岸步道散步，欣賞懸崖和海景。",
      },
    },
    {
      name: sound("정방폭포", "Jeongbang Falls", "チョンバン瀑布"), kind: "sight",
      area: sound("서귀포시 동홍동", "Donghong-dong, Seogwipo-si", "ソギポ市 トンホン洞"), x: 188, y: 152,
      overview: {
        ko: "폭포수가 바다로 바로 떨어지는 보기 드문 해안 폭포입니다. 계단을 내려가면 폭포 가까이에서 물보라를 느낄 수 있습니다.",
        en: "A rare waterfall that falls straight into the sea. Walk down the stairs to feel the spray up close.",
        ja: "滝の水がそのまま海に落ちる珍しい海岸の滝です。階段を下りると、すぐ近くで水しぶきを感じられます。",
        zh: "瀑布直接落入大海，是少見的海岸瀑布。走下階梯就能近距離感受水花。",
      },
    },
    {
      name: sound("쇠소깍", "Soesokkak", "セソッカク"), kind: "sight",
      area: sound("서귀포시 하효동", "Hahyo-dong, Seogwipo-si", "ソギポ市 ハヒョ洞"), x: 208, y: 149,
      overview: {
        ko: "민물과 바닷물이 만나는 깊은 물웅덩이 계곡입니다. 전통 배 테우나 카약 체험으로 계곡을 가까이에서 볼 수 있습니다.",
        en: "A deep pool where fresh water meets the sea. You can see it up close on a traditional raft (teu) or a kayak.",
        ja: "淡水と海水が出会う深い淵の渓谷です。伝統の筏(テウ)やカヤックで間近に見られます。",
        zh: "淡水與海水交會的深潭溪谷。可以搭傳統木筏（teu）或划獨木舟近距離欣賞。",
      },
    },
    {
      name: sound("위미항", "Wimi Port", "ウィミ港"), kind: "port",
      area: sound("서귀포시 남원읍", "Namwon-eup, Seogwipo-si", "ソギポ市 ナムウォン邑"), x: 228, y: 144,
      overview: {
        ko: "따뜻한 남쪽의 국가어항으로 제주올레 5코스가 지납니다. 한라산 쪽으로 지는 노을을 볼 수 있고 가까운 곳에 위미동백나무군락이 있습니다.",
        en: "A warm southern fishing port along Jeju Olle Trail 5. Enjoy sunsets toward Hallasan and nearby Wimi camellia groves.",
        ja: "温暖な南の漁港で、済州オルレ5コースが通ります。漢拏山へ沈む夕日や近くの椿の群落を楽しめます。",
        zh: "溫暖南部的漁港，濟州偶來5號路線經過此地，可遠眺漢拏山夕陽與附近的山茶花群落。",
      },
    },
  ],
  west: [
    {
      name: sound("한담해안산책로", "Handam Coastal Walk", "ハンダム海岸散歩道"), kind: "sight",
      area: sound("제주시 애월읍", "Aewol-eup, Jeju-si", "チェジュ市 エウォル邑"), x: 76, y: 44,
      overview: {
        ko: "애월 바다를 바로 옆에 두고 걷는 해안 산책로입니다. 주변 카페에서 바다를 보며 쉬어 가기 좋습니다.",
        en: "A coastal walk right beside the Aewol sea. Cafés nearby let you rest while looking at the sea.",
        ja: "エウォルの海をすぐそばに歩く海岸の散歩道です。近くのカフェで海を見ながら休めます。",
        zh: "緊鄰Aewol海邊的海岸步道。可以在附近咖啡店看海休息。",
      },
    },
    {
      name: sound("곽지해수욕장", "Gwakji Beach", "クァクチ海水浴場"), kind: "beach",
      area: sound("제주시 애월읍", "Aewol-eup, Jeju-si", "チェジュ市 エウォル邑"), x: 62, y: 42,
      overview: {
        ko: "넓은 모래밭과 차가운 용천수 노천탕이 있는 해변입니다. 서쪽 해안도로 드라이브 중에 들르기 좋습니다.",
        en: "A beach with a wide sandy shore and an outdoor pool of cold spring water. A nice stop on a west-coast drive.",
        ja: "広い砂浜と冷たい湧き水の露天の水場がある浜辺です。西海岸ドライブの途中に寄りやすいです。",
        zh: "有寬闊沙灘和冰涼湧泉露天水池的海灘。適合西海岸兜風時順道停留。",
      },
    },
    {
      name: sound("협재해수욕장", "Hyeopjae Beach", "ヒョプチェ海水浴場"), kind: "beach",
      area: sound("제주시 한림읍", "Hallim-eup, Jeju-si", "チェジュ市 ハルリム邑"), x: 40, y: 52, word: "물질", mission: "바당",
      overview: {
        ko: "에메랄드빛 얕은 바다와 흰 모래, 건너편 비양도 풍경으로 사랑받는 해변입니다. 물이 얕아 아이와 놀기에도 좋습니다.",
        en: "Loved for its emerald shallow water, white sand and the view of Biyangdo island. The water is shallow, good for kids.",
        ja: "エメラルド色の浅い海と白い砂、向かいのピヤンドの景色で人気の浜辺です。水が浅く、子どもとも遊びやすいです。",
        zh: "以翡翠色淺海、白沙和對面Biyangdo島的景色而受喜愛。海水淺，適合和孩子玩。",
      },
    },
    {
      name: sound("수월봉", "Suwolbong Peak", "スウォルボン"), kind: "sight",
      area: sound("제주시 한경면", "Hangyeong-myeon, Jeju-si", "チェジュ市 ハンギョン面"), x: 20, y: 90,
      overview: {
        ko: "제주 서쪽 끝의 낮은 봉우리입니다. 화산재가 쌓인 절벽 지층과 차귀도로 지는 노을을 볼 수 있습니다.",
        en: "A low peak at Jeju's western tip. See cliff layers of piled-up volcanic ash and the sunset over Chagwido island.",
        ja: "済州の西の端にある低い峰です。火山灰が積もった崖の地層と、チャグィドに沈む夕日が見られます。",
        zh: "位於濟州西端的低矮山峰。可以看到火山灰堆積的懸崖地層，以及落向Chagwido島的夕陽。",
      },
    },
    {
      name: sound("모슬포항", "Moseulpo Port", "モスルポ港"), kind: "port",
      area: sound("서귀포시 대정읍", "Daejeong-eup, Seogwipo-si", "ソギポ市 テジョン邑"), x: 50, y: 122, word: "불턱", mission: "불턱",
      overview: {
        ko: "겨울 방어로 유명한 항구입니다. 송악산과 마라도 여객선 터미널이 가까워 함께 들르기 좋습니다.",
        en: "A port famous for winter yellowtail fish. Songaksan and the Marado ferry terminal are nearby.",
        ja: "冬のブリで有名な港です。ソンアクサンやマラド行きの旅客船ターミナルが近くにあります。",
        zh: "以冬季鰤魚聞名的港口。附近有Songaksan和前往Marado的客船碼頭。",
      },
    },
    {
      name: sound("송악산 둘레길", "Songaksan Trail", "ソンアクサン・トゥレギル"), kind: "sight",
      area: sound("서귀포시 대정읍", "Daejeong-eup, Seogwipo-si", "ソギポ市 テジョン邑"), x: 62, y: 132,
      overview: {
        ko: "바다 절벽을 따라 한 바퀴 도는 둘레길입니다. 가파르지 않고 마라도와 산방산이 보이는 풍경이 이어집니다.",
        en: "A trail looping along sea cliffs. It is not steep, with views of Marado and Sanbangsan all the way.",
        ja: "海の崖に沿って一周する遊歩道です。急ではなく、マラドやサンバンサンが見える景色が続きます。",
        zh: "沿著海邊懸崖繞一圈的步道。坡度不陡，沿途可以看到Marado和Sanbangsan。",
      },
    },
    {
      name: sound("마라도", "Marado Island", "マラド"), kind: "island",
      area: sound("서귀포시 대정읍", "Daejeong-eup, Seogwipo-si", "ソギポ市 テジョン邑"), x: 66, y: 164,
      overview: {
        ko: "우리나라 가장 남쪽의 작은 섬입니다. 배로 들어가 한 시간쯤이면 섬 둘레를 한 바퀴 걸을 수 있습니다.",
        en: "Korea's southernmost small island. Take a boat there and walk all the way around it in about an hour.",
        ja: "韓国でいちばん南の小さな島です。船で渡り、1時間ほどで島を一周歩けます。",
        zh: "韓國最南端的小島。搭船過去，大約一小時就能繞島走一圈。",
      },
    },
    {
      name: sound("사계항", "Sagye Port", "サゲ港"), kind: "port",
      area: sound("서귀포시 안덕면", "Andeok-myeon, Seogwipo-si", "ソギポ市 アンドク面"), x: 74, y: 132,
      overview: {
        ko: "산방산 아래 자리한 아담한 포구로 제주올레 10코스가 지납니다. 바다 건너 형제섬과 산방산이 한눈에 보입니다.",
        en: "A cozy harbor below Sanbangsan along Jeju Olle Trail 10, with views of Hyeongjeseom Islets across the water.",
        ja: "サンバンサンのふもとにある小さな港で、済州オルレ10コースが通ります。海の向こうに兄弟島が見えます。",
        zh: "位於山房山腳下的小漁港，濟州偶來10號路線經過此地，隔海可望見兄弟島與山房山。",
      },
    },
  ],
};

/** 해녀 삼춘의 물질 도구(낱말 카드 구역 스티커). 이름은 제주어 그대로, 뜻풀이만 네 언어로. */
export type HaenyeoToolId = "tewak" | "bitchang" | "golgaengi" | "nun";
/** AI 실사화 이미지가 들어 있는 해안 명소 번호 → 만든 도구 이름.
 *  web/public/real/coast/C001.jpg 처럼 파일을 넣은 뒤 여기에 한 줄 더합니다(docs/coast-ai-images.md).
 *  표에 없는 명소는 지금 그림 · 사진이 그대로 나와요. */
export const AI_COAST_PHOTOS: Record<string, string> = {
  // 동 · 서 · 남 · 북 26곳 모두(C023~C026 새 포구 4곳 포함) — 사용자가 만든 AI 실사화 이미지(만든 도구 이름은 받지 못해 "AI 생성"으로 적음)
  C001: "AI 생성",
  C002: "AI 생성",
  C003: "AI 생성",
  C004: "AI 생성",
  C005: "AI 생성",
  C006: "AI 생성",
  C007: "AI 생성",
  C008: "AI 생성",
  C009: "AI 생성",
  C010: "AI 생성",
  C011: "AI 생성",
  C012: "AI 생성",
  C013: "AI 생성",
  C014: "AI 생성",
  C015: "AI 생성",
  C016: "AI 생성",
  C017: "AI 생성",
  C018: "AI 생성",
  C019: "AI 생성",
  C020: "AI 생성",
  C021: "AI 생성",
  C022: "AI 생성",
  C023: "AI 생성",
  C024: "AI 생성",
  C025: "AI 생성",
  C026: "AI 생성",
};

export const HAENYEO_TOOLS: Record<HaenyeoToolId, { name: string; gloss: Localized }> = {
  tewak: { name: "테왁 · 망사리", gloss: { ko: "뜨는 공 · 그물 자루", en: "float & net bag", ja: "浮き・網袋", zh: "浮球・網袋" } },
  bitchang: { name: "빗창", gloss: { ko: "전복 따는 쇠", en: "abalone bar", ja: "アワビをはがす鉄", zh: "撬鮑魚的鐵條" } },
  golgaengi: { name: "골갱이", gloss: { ko: "작은 갈고리 호미", en: "little hook hoe", ja: "小さなかぎ鍬", zh: "小鉤鋤" } },
  nun: { name: "눈", gloss: { ko: "해녀 물안경", en: "diving goggles", ja: "海女の水中めがね", zh: "海女潛水鏡" } },
};

/** 포스터 암호 미션 이름(제주어). 번역하지 않고 소리 나는 대로. */
export const MISSION_NAME: Record<string, Localized> = {
  바당: sound("바당", "Badang", "バダン"),
  물질: sound("물질", "Muljil", "ムルジル"),
  불턱: sound("불턱", "Bulteok", "プルトク"),
  테왁: sound("테왁", "Tewak", "テワク"),
};

export const WORDS: SeaWord[] = [
  {
    word: "불턱", video: "bulteok", reading: { ko: "[불턱]", en: "[bul-teok]", ja: "[プルトク]", zh: "[bul-teok]" },
    place: sound("모슬포항", "Moseulpo Port", "モスルポ港"), tone: "coral",
    meaning: { ko: "해녀가 물질 앞뒤로 불을 쬐며 쉬던, 돌담을 두른 자리", en: "A stone-walled spot where haenyeo warmed up by a fire before and after diving", ja: "海女が潜る前後に火にあたって休んだ、石垣で囲まれた場所", zh: "海女潛水前後烤火休息、以石牆圍起的地方" },
    ref: { text: {ko: "썰물에 물고기를 가두는 돌담은 원담, 물질 뒤 몸을 녹이던 돌울타리는 불턱이에요. 둘 다 들어가거나 오르지 않아요.", en: "A wondam is a stone wall that traps fish at low tide; a bulteok is the stone shelter where haenyeo warmed up after diving. Don't go in or climb on either.", ja: "引き潮で魚を閉じこめる石垣がウォンダム、ムルチルのあと体を温めた石囲いがプルトクです。どちらも入ったり登ったりしません。", zh: "退潮時把魚困住的石牆叫 wondam，潛水後取暖的石圍叫 bulteok。兩者都不要進去或爬上去。"}, source: { ko: "한국문화원연합회", en: "Korean Cultural Center Association", ja: "韓国文化院連合会", zh: "韓國文化院聯合會" }, href: "https://ncms.nculture.org/stonecraft/story/6900" },
    story: {
      ko: "차가운 바다에서 나온 해녀 삼춘들은 바람을 막는 돌담 안에 불을 피워 몸을 녹였어요. 옷을 갈아입고 오늘 바다가 어땠는지 이야기를 나누던 쉼터예요.",
      en: "Coming out of the cold sea, haenyeo warmed up by a fire inside a stone wall that blocked the wind. It was a resting place where they changed clothes and talked about the sea that day.",
      ja: "冷たい海から上がった海女さんたちは、風をさえぎる石垣の中で火をたいて体を温めました。着替えをして、今日の海の様子を話し合った休み場所です。",
      zh: "從冰冷的海裡上來後，海女們在擋風的石牆裡生火取暖。這是她們換衣服、聊聊今天海況的休息處。",
    },
  },
  {
    word: "테왁", video: "tewak", reading: { ko: "[테왁]", en: "[te-wak]", ja: "[テワク]", zh: "[te-wak]" },
    place: { ko: "성산일출봉 앞바다", en: "Sea off Seongsan Ilchulbong", ja: "ソンサン・イルチュルボンの前の海", zh: "Seongsan Ilchulbong 前方海域" }, tone: "yellow",
    meaning: { ko: "물 위에서 몸을 기대어 쉬는 둥근 뜸", en: "A round float haenyeo hold onto to rest on the water", ja: "海女が水面でつかまって休む丸い浮き", zh: "海女在水面上抓著休息的圓形浮球" },
    ref: { text: {ko: "산소통 없이 바다에 들어가 해산물을 캐는 제주 해녀 문화는 2016년 유네스코 인류무형문화유산에 올랐어요.", en: "The culture of Jeju haenyeo, who dive without air tanks to gather seafood, was added to UNESCO's Intangible Cultural Heritage list in 2016.", ja: "酸素ボンベなしで海にもぐり海産物をとる済州の海女文化は、2016年にユネスコ無形文化遺産に登録されました。", zh: "不用氧氣瓶潛入海中採集海產的濟州海女文化，於2016年列入聯合國教科文組織人類非物質文化遺產。"}, source: { ko: "유네스코", en: "UNESCO", ja: "ユネスコ", zh: "聯合國教科文組織" }, href: "https://ich.unesco.org/en/RL/culture-of-jeju-haenyo-women-divers-01068" },
    story: {
      ko: "해녀는 테왁을 붙잡고 물 위에 떠서 숨을 골라요. 딴 해산물은 테왁 아래에 단 그물 자루, 망사리에 담아요. 옛날에는 박을 말려 테왁을 만들었어요.",
      en: "Haenyeo hold on to the tewak and float to catch their breath. The seafood they gather goes into a net bag called mangsari, hanging under the tewak. Long ago, tewak were made from dried gourds.",
      ja: "海女さんはテワクにつかまって水に浮かび、息を整えます。とった海産物はテワクの下につけた網の袋、マンサリに入れます。昔はひょうたんを干してテワクを作りました。",
      zh: "海女抓著tewak浮在水面上調整呼吸。採到的海產放進掛在下面的網袋mangsari。以前是把葫蘆曬乾做成tewak。",
    },
  },
  {
    word: "구쟁기", video: "gujaengi", reading: { ko: "[구쟁기]", en: "[gu-jaeng-gi]", ja: "[クジェンギ]", zh: "[gu-jaeng-gi]" },
    place: sound("우도", "Udo Island", "ウド"), tone: "mint",
    meaning: { ko: "‘소라’를 부르는 제주말", en: "The Jeju word for turban shell (sora)", ja: "サザエ(ソラ)を指す済州のことば", zh: "濟州話的「海螺（蠑螺）」" },
    ref: { text: {ko: "구쟁기처럼 제주어 한 마디를 쓸 때는 뜻과 쓰임을 제주어왓에서 먼저 확인해요.", en: "When you use a Jeju word like gujaengi, check its meaning and usage on Jejueo Wat first.", ja: "クジェンギのような済州語を使うときは、意味と使い方を先に済州語ワッで確かめよう。", zh: "使用 gujaengi 這樣的濟州話時，先到 Jejueo Wat 確認意思和用法。"}, source: { ko: "제주어왓", en: "Jejueo Wat", ja: "済州語ワッ", zh: "Jejueo Wat" }, href: "https://www.jeju.go.kr/jejueo/index.htm" },
    story: {
      ko: "해녀는 숨을 꾹 참고 바닷속으로 들어가 바위 틈의 구쟁기를 찾아요. 숨이 차면 물 위로 올라와 휘— 숨비소리를 내고, 다시 바닷속으로 들어가요.",
      en: "Haenyeo hold their breath, dive down and look for gujaengi between the rocks. When out of breath, they come up, let out a whistling sumbisori — “hwee—” — and dive again.",
      ja: "海女さんは息をぐっと止めて海にもぐり、岩のすき間のクジェンギを探します。息が苦しくなると水面に上がって「ヒュー」とスムビソリを出し、また海にもぐります。",
      zh: "海女屏住呼吸潛入海中，在岩縫裡找gujaengi。快喘不過氣時浮上水面，發出「咻——」的sumbisori（換氣聲），再潛回海裡。",
    },
  },
  {
    word: "물질", video: "muljil", reading: { ko: "[물찔]", en: "[mul-jjil]", ja: "[ムルチル]", zh: "[mul-jjil]" },
    place: sound("협재해수욕장", "Hyeopjae Beach", "ヒョプチェ海水浴場"), tone: "lime",
    meaning: { ko: "해녀가 바닷속에 들어가 해산물을 따는 일", en: "The work of haenyeo diving into the sea to gather seafood", ja: "海女が海にもぐって海産物をとる仕事", zh: "海女潛入海中採集海產的工作" },
    ref: { text: {ko: "물질은 해녀 삼춘의 생업이에요. 존중하고, 일하는 모습을 찍을 때는 먼저 동의를 받아요.", en: "Muljil is how haenyeo make a living. Respect their work, and ask first before taking photos of them working.", ja: "ムルチルは海女さんの仕事です。大切にして、働く姿を撮るときは先に許しをもらおう。", zh: "muljil 是海女的生計。請尊重，拍攝她們工作前要先徵得同意。"}, source: { ko: "유네스코", en: "UNESCO", ja: "ユネスコ", zh: "聯合國教科文組織" }, href: "https://ich.unesco.org/en/RL/culture-of-jeju-haenyo-women-divers-01068" },
    story: {
      ko: "해녀 삼춘들은 테왁을 들고 여럿이 함께 바다로 나가요. 숨이 긴 삼춘은 깊은 곳에서, 처음 배우는 해녀는 얕은 곳에서 서로를 살피며 물질해요. 끝나면 딴 것을 나누며 마을 바다를 함께 가꿔요.",
      en: "Haenyeo carry their tewak and head out to sea together. Those who can hold their breath long dive deep, while beginners stay in the shallows, and everyone keeps an eye on each other. Afterward they share the catch and care for the village sea together.",
      ja: "海女さんたちはテワクを持って、みんなでいっしょに海へ出ます。息の長い海女さんは深いところ、習いはじめの海女さんは浅いところで、おたがいを見守りながらムルチルをします。終わったらとったものを分け合い、村の海をいっしょに守ります。",
      zh: "海女們帶著tewak，一起出海。憋氣久的海女潛到深處，剛開始學的海女留在淺處，大家互相照看著進行muljil。結束後分享採到的海產，一起守護村莊的海。",
    },
  },
];

/** 크루를 누르면 읽어 줄 제주어 인사. 캐릭터마다 목소리 높이(pitch)·빠르기(rate)를 다르게 둡니다. */
/**
 * 해녀 이모의 제주어 말풍선(지킬 것 구역). 번역하지 않고 제주어 그대로, 아래에 뜻(t.badge)을 함께 보여 줘요.
 * "-ㅂ서예"는 크루 인사 "혼저 옵서예"와 같은 제주어 높임 부탁 끝말. 새 녹음(2026-12-08)이 이 한마디뿐이라 글도 맞췄어요.
 */
export const HAENYEO_IMO_LINE = "눈으로만 봅서예!";

/** 해녀 이모 말풍선 🔊: 해녀 할머니 목소리 — 여자 음성을 고르고, 낮게(0.7) · 천천히(0.75) 읽어요. 제주어 글 그대로 한국어 음성으로. */
export const HAENYEO_IMO_VOICE = { pitch: 0.7, rate: 0.75, gender: "female" as const };

/**
 * 시작 화면 바당이 목소리: 남자아이처럼 — 기기에 있는 자연스러운 남자 음성을 먼저 고르고(speech.ts pickVoice),
 * 높이는 살짝만 올려(1.25) 어른 목소리보다 어리게, 빠르기는 보통으로 자연스럽게.
 */
export const BADANG_VOICE = { pitch: 1.25, rate: 1.0, gender: "male" as const };

/** 바다 낱말 소리: 녹음 대신 브라우저 음성으로, 꼬마 탐험대답게 남자 음성을 높고 느리게 읽어 남자 어린이 목소리처럼 들리게 합니다. */
export const WORD_VOICE = { pitch: 1.8, rate: 0.85, gender: "male" as const };

// 누르면 "나는 ○○야!" 하고 자기 인사를 해요(lib/explorer.ts 의 introLine). 넷 다 높고 귀엽게, 서로 다르게:
// 크루도 꼬마 탐험대 남자 어린이 목소리(gender: "male" — 남자 음성에 캐릭터마다 다른 높이).
// 테왁이 — 씩씩한 대장, 구쟁이 — 제일 높고 앙증맞게, 숨비 — 빠르고 신나게, 숭숭이 — 느긋하고 동글동글하게
export const CREW_SPEECH: Record<CrewId, { name: string; text: string; pitch: number; rate: number; gender: "male" }> = {
  tewagi: { name: "테왁이", text: "혼저 옵서예!", pitch: 1.5, rate: 1.0, gender: "male" },
  gujaengi: { name: "구쟁이", text: "동그라미 세모는, 바당!", pitch: 1.95, rate: 1.05, gender: "male" },
  sungsungi: { name: "숭숭이", text: "길은 내가 알아!", pitch: 1.3, rate: 0.85, gender: "male" },
  sumbi: { name: "숨비", text: "휘이~ 모여라!", pitch: 1.75, rate: 1.2, gender: "male" },
};

/** 크루도 맡은 해안의 동 → 서 → 남 → 북 순서로 */
export const CREW_ORDER: CrewId[] = ["tewagi", "gujaengi", "sumbi", "sungsungi"];

/**
 * 어린이 플로깅 — 함께하는 방법. 2026-12-02 에 누리집이 열리는지 · 누가 운영하는지 확인한 곳만 둡니다.
 * 1365: 행정안전부 자원봉사포털(플로깅 · 해변 정화 봉사 찾기), 제주 플로깅 지원사업: 제주관광공사(10명 이상 단체,
 * 2026년 모집은 끝남 — 해마다 공고), 세이브제주바다: 제주 해변 정화 · 환경교육 단체.
 */
export const PLOGGING_LINKS: { id: string; href: string; title: "plog1365" | "plogJeju" | "plogSave"; desc: "plog1365D" | "plogJejuD" | "plogSaveD" }[] = [
  { id: "1365", href: "https://www.1365.go.kr/", title: "plog1365", desc: "plog1365D" },
  { id: "jeju-plogging", href: "https://www.visitjeju.net/kr/festival/view?contentsid=CNTS_300000000014363", title: "plogJeju", desc: "plogJejuD" },
  { id: "savejejubada", href: "https://savejejubada.imweb.me/", title: "plogSave", desc: "plogSaveD" },
];

/**
 * 마무리 — 제주에서 궁금하거나 도움이 필요할 때 연락처. 2026-12-02 공식 누리집에서 확인한 번호만 둡니다.
 * 120만덕콜센터: jeju.go.kr/online/minwon/call.htm (국번없이 120, 타 지역 064-120, 365일 07~22시, 영 · 중 · 일 09~18시)
 * 1330: visitkorea.or.kr (국내 1330, 해외 +82-2-1330, 여러 언어). 119 · 112: 긴급 신고(바다 사고도 119 로 통합).
 * tel 은 어디서 걸어도 되는 번호로 적어요(120 은 제주 밖에서 064-120).
 */
export const CONTACTS: { id: string; number: string; tel: string; urgent: boolean; name: "contact120" | "contact1330" | "contact119" | "contact112"; desc: "contact120D" | "contact1330D" | "contact119D" | "contact112D" }[] = [
  { id: "120", number: "120", tel: "064120", urgent: false, name: "contact120", desc: "contact120D" },
  { id: "1330", number: "1330", tel: "1330", urgent: false, name: "contact1330", desc: "contact1330D" },
  { id: "119", number: "119", tel: "119", urgent: true, name: "contact119", desc: "contact119D" },
  { id: "112", number: "112", tel: "112", urgent: true, name: "contact112", desc: "contact112D" },
];

/**
 * 마무리 Tip — 아이와 맛보기 좋은 제주 바다 음식. 특정 식당 이름은 넣지 않아요(영업 · 아이 동반 여부가 자주 바뀌어서).
 * seven: 제주특별자치도가 고른 '제주 7대 향토음식'(2014)에 드는 음식. 보말칼국수 · 전복죽은 7대에는 없지만 바닷가에서 흔한 음식.
 */
/** 아이 편의: 아기 의자 · 유아 식기 · 미취학 아이는 1인 1메뉴를 안 시켜도 돼요. 화면엔 안 보이지만, 목록에 넣은 근거로 적어 둬요 */
export type KidPerk = "chair" | "dishes" | "noMinimum";
/** note: 근거 한 줄(평점 · 후기 · 확인 못 한 것). 아이 편의가 확인 안 된 곳은 반드시 note 로 그렇다고 적어요 */
/** since: 노포(오래된 동네 맛집)면 문을 연 해. 해가 기사에 없으면 0(노포로만 표시) */
export type KidFoodPlace = { dish: string; name: string; query: string; perks: KidPerk[]; area: Localized; note?: Localized; since?: number };

/** 메뉴 옆 해물 그림(SeafoodPic.tsx) */
export type SeafoodPicKey = "abalone" | "tilefish" | "hairtail" | "urchin" | "snail" | "sushi" | "meatNoodle" | "mackerel" | "buckwheat" | "beefSoup" | "sashimi";

/** 음식 갈래 — 메뉴를 죽 · 구이 · 국·탕 · 면 · 회·초밥으로 묶어 골라요 */
export type FoodKind = "porridge" | "grill" | "soup" | "noodle" | "raw";
export const FOOD_KINDS: FoodKind[] = ["porridge", "grill", "soup", "noodle", "raw"];

/** 음식 이름 번역 — 화면엔 한국어 이름(가게에서 쓰는 말)을 크게, 다른 언어 화면에선 그 언어 뜻을 옆에 함께 적어요 */
export const SEA_FOOD_NAMES: Record<string, Record<Exclude<Lang, "ko">, string>> = {
  전복죽: { en: "Abalone porridge", ja: "アワビのおかゆ", zh: "鮑魚粥" },
  보말죽: { en: "Sea snail porridge", ja: "ボマル（巻き貝）のおかゆ", zh: "海螺粥" },
  옥돔구이: { en: "Grilled tilefish", ja: "アマダイの塩焼き", zh: "烤方頭魚" },
  "고등어구이 · 조림": { en: "Grilled or braised mackerel", ja: "サバの塩焼き・煮付け", zh: "烤鯖魚・燉鯖魚" },
  갈치국: { en: "Hairtail fish soup", ja: "タチウオのスープ", zh: "白帶魚湯" },
  성게국: { en: "Sea urchin soup", ja: "ウニのスープ", zh: "海膽湯" },
  각재기국: { en: "Horse mackerel soup", ja: "アジのスープ", zh: "竹筴魚湯" },
  "맑은 해장국": { en: "Clear beef soup", ja: "あっさり牛肉スープ（ヘジャンクッ）", zh: "清燉牛肉湯" },
  보말칼국수: { en: "Sea snail noodle soup", ja: "ボマル（巻き貝）のカルグクス", zh: "海螺刀切麵" },
  고기국수: { en: "Pork noodle soup", ja: "豚肉のせ麺（コギククス）", zh: "豬肉湯麵" },
  "메밀 국수": { en: "Buckwheat noodles", ja: "そば", zh: "蕎麥麵" },
  회: { en: "Raw fish (sashimi)", ja: "刺身", zh: "生魚片" },
  초밥: { en: "Sushi", ja: "寿司", zh: "壽司" },
};

export const SEA_FOODS: { name: string; pic: SeafoodPicKey; kind: FoodKind; seven: boolean; note: Localized }[] = [
  {
    name: "전복죽", kind: "porridge", pic: "abalone", seven: false,
    note: { ko: "부드럽고 순해서 아이 첫 제주 음식으로 좋아요. 바닷가 '해녀의 집'에서 많이 팔아요.", en: "Soft and mild — a great first Jeju dish for kids. Often served at seaside 'haenyeo houses'.", ja: "やわらかくてやさしい味。子どもの最初の済州料理におすすめ。海辺の「海女の家」でよく出しています。", zh: "柔軟清淡，很適合當孩子的第一道濟州料理。海邊的「海女之家」常有賣。" },
  },
  {
    name: "보말죽", kind: "porridge", pic: "snail", seven: false,
    note: { ko: "바닷가 바위의 작은 고둥(보말)을 넣은 죽이에요. 전복죽처럼 고소하고 부드러워요.", en: "Porridge with bomal, small sea snails from the seaside rocks. Nutty and soft like abalone porridge.", ja: "海辺の岩の小さな巻き貝（ボマル）を入れたおかゆ。アワビがゆのように香ばしくてやわらか。", zh: "加入海邊岩石小海螺（bomal）的粥，像鮑魚粥一樣香濃柔軟。" },
  },
  {
    name: "옥돔구이", kind: "grill", pic: "tilefish", seven: true,
    note: { ko: "제주 7대 향토음식. 짭조름하게 구운 옥돔이에요. 가시는 어른이 발라 주세요.", en: "One of Jeju's 7 local dishes: lightly salted grilled tilefish. Grown-ups, please remove the bones.", ja: "済州7大郷土料理。塩をきかせて焼いたアマダイ。骨は大人が取ってあげてね。", zh: "濟州七大鄉土料理。微鹹烤馬頭魚，魚刺請大人幫忙挑掉。" },
  },
  {
    name: "고등어구이 · 조림", kind: "grill", pic: "mackerel", seven: false,
    note: { ko: "고등어구이는 아이 밥반찬으로 좋아요. 조림집이라도 고등어구이가 있는 곳을 골랐어요. 조림은 매울 수 있어요.", en: "Grilled mackerel goes well with rice for kids. We picked braised-fish places that also serve grilled mackerel. Braised dishes can be spicy.", ja: "焼きサバは子どものごはんのおかずにぴったり。煮付けのお店でも焼きサバがあるところを選んだよ。煮付けは辛いことも。", zh: "烤鯖魚很適合孩子配飯。燉魚店也挑了有烤鯖魚的。燉煮料理可能偏辣。" },
  },
  {
    name: "갈치국", kind: "soup", pic: "hairtail", seven: true,
    note: { ko: "제주 7대 향토음식. 갈치와 호박을 넣은 맑은 국이에요. 가시를 조심해요.", en: "One of Jeju's 7 local dishes: clear soup with hairtail fish and squash. Watch out for bones.", ja: "済州7大郷土料理。タチウオとカボチャの澄んだスープ。骨に気をつけてね。", zh: "濟州七大鄉土料理。放白帶魚和南瓜的清湯，小心魚刺。" },
  },
  {
    name: "성게국", kind: "soup", pic: "urchin", seven: true,
    note: { ko: "제주 7대 향토음식. 성게와 미역을 넣은 국이라 미역국처럼 부드러워요.", en: "One of Jeju's 7 local dishes: sea urchin and seaweed soup, gentle like Korean seaweed soup.", ja: "済州7大郷土料理。ウニとわかめのスープで、わかめスープのようにやさしい味。", zh: "濟州七大鄉土料理。海膽加海帶的湯，像海帶湯一樣溫和。" },
  },
  {
    name: "각재기국", kind: "soup", pic: "mackerel", seven: false,
    note: { ko: "전갱이(각재기)를 넣고 배추와 된장으로 끓인 제주 향토 국이에요. 맵지 않지만 가시를 조심해요.", en: "A Jeju local soup of horse mackerel (gakjaegi) with napa cabbage and soybean paste. Not spicy, but watch out for bones.", ja: "アジ（カクチェギ）と白菜をみそで煮た済州の郷土スープ。辛くないけど骨に気をつけてね。", zh: "用竹莢魚（gakjaegi）、白菜和大醬煮的濟州鄉土湯。不辣，但要小心魚刺。" },
  },
  {
    name: "맑은 해장국", kind: "soup", pic: "beefSoup", seven: false,
    note: { ko: "소고기와 콩나물을 넣은 제주식 해장국이에요. 빨간 양념(다대기)을 빼면 아이도 맑은 국물로 먹어요.", en: "Jeju-style beef and bean-sprout soup. Ask them to leave out the red chili paste (dadaegi) and kids can enjoy the clear broth.", ja: "牛肉ともやしの済州風ヘジャンクク。赤い薬味（タデギ）を抜けば子どもも澄んだスープで食べられるよ。", zh: "加牛肉和豆芽的濟州式解酒湯。不加紅色辣醬（dadaegi），孩子也能喝清湯。" },
  },
  {
    name: "보말칼국수", kind: "noodle", pic: "snail", seven: false,
    note: { ko: "바닷가 바위에 사는 작은 고둥(보말)으로 국물을 낸 칼국수예요.", en: "Noodle soup made with bomal, small sea snails from the seaside rocks.", ja: "海辺の岩にすむ小さな巻き貝（ボマル）でだしをとったうどん。", zh: "用海邊岩石上的小海螺（bomal）熬湯的刀削麵。" },
  },
  {
    name: "고기국수", kind: "noodle", pic: "meatNoodle", seven: false,
    note: { ko: "돼지 뼈 국물에 도톰한 면과 돼지고기 수육을 올린 제주 향토 국수예요. 맵지 않아 아이와 나눠 먹기 좋아요.", en: "A Jeju local noodle soup: thick noodles in pork-bone broth topped with sliced pork. Not spicy, easy to share with kids.", ja: "豚骨スープに太めの麺とゆで豚をのせた済州の郷土麺。辛くないので子どもと分けやすいよ。", zh: "濟州鄉土麵：豬骨湯加粗麵和白切豬肉。不辣，適合和孩子分著吃。" },
  },
  {
    name: "메밀 국수", kind: "noodle", pic: "buckwheat", seven: false,
    note: { ko: "제주는 메밀이 많이 나는 곳이에요. 메밀로 뽑은 면을 시원한 냉면이나 따뜻한 칼국수로 먹어요.", en: "Jeju grows lots of buckwheat. Buckwheat noodles come cold (naengmyeon) or in warm noodle soup.", ja: "済州はそばの実がたくさんとれるところ。そばの麺を冷たい冷麺や温かいカルグクスで。", zh: "濟州盛產蕎麥。蕎麥麵可以做成冰涼的冷麵或熱騰騰的刀削麵。" },
  },
  {
    name: "회", kind: "raw", pic: "sashimi", seven: false,
    note: { ko: "그날 잡은 제주 생선회예요. 날것은 어린아이 배가 놀랄 수 있어, 아이는 함께 나오는 고등어구이 · 미역국부터 먹어요.", en: "Fresh Jeju sashimi caught that day. Raw fish can upset little tummies, so kids can start with the grilled mackerel or seaweed soup.", ja: "その日にとれた済州の刺身。生ものは小さい子のおなかがびっくりすることもあるので、子どもは焼きサバやわかめスープから。", zh: "當天捕撈的濟州生魚片。生食可能讓小小孩肚子不舒服，孩子可以先吃烤鯖魚或海帶湯。" },
  },
  {
    name: "초밥", kind: "raw", pic: "sushi", seven: false,
    note: { ko: "제주 바다 생선을 얹은 초밥이에요. 날생선은 어린아이 배가 놀랄 수 있어 달걀 · 익힌 새우 초밥부터 맛봐요.", en: "Sushi topped with Jeju fish. Raw fish can upset little tummies, so start with egg or cooked-shrimp sushi.", ja: "済州の海の魚をのせたお寿司。生の魚は小さい子のおなかがびっくりすることもあるので、玉子や火を通したエビから。", zh: "放上濟州海魚的壽司。生魚可能讓小小孩肚子不舒服，先從玉子燒、熟蝦壽司開始吧。" },
  },
];

/**
 * 메뉴별로 아이와 가기 좋은 식당. 같은 식당은 한 메뉴에만, 메뉴 안에서는 평점 · 아이 근거가 확실한 곳부터. 정확한 정보가 먼저라서, 그 메뉴를 실제로 팔고
 * 아기 의자 · 유아 식기 같은 아이 편의가 육아 정보 사이트나 방문 후기에서 확인된 곳만 넣었어요(2026-12-02 확인).
 * 놀이방이 있는 해산물 식당은 찾지 못해 넣지 않았어요. query 는 네이버 지도에서 찾을 검색어(이름 + 동네).
 */
export const KID_FOOD_PLACES: KidFoodPlace[] = [
  { dish: "전복죽", name: "안녕전복", query: "안녕전복 제주공항본점", perks: [],
    area: { ko: "제주시 도두동 · 공항 근처", en: "Dodu-dong, near Jeju Airport", ja: "済州市・道頭洞（空港の近く）", zh: "濟州市 道頭洞（近機場）" },
    note: { ko: "다이닝코드 4.7점(16명) · 넓고 깔끔, 아이 동반 후기('아이들도 전복죽을 아주 잘 먹었어요'). 아기 의자는 확인 못 했어요", en: "DiningCode 4.7 (16 ratings), spacious and clean; families say kids loved the porridge. High chair not confirmed", ja: "DiningCode 4.7点（16人）・広くて清潔、子ども連れのレビュー（子どももアワビがゆをよく食べた）。ベビーチェアは未確認", zh: "DiningCode 4.7分（16人）・寬敞乾淨，親子評論說孩子很愛鮑魚粥。兒童椅未確認" } },
  { dish: "전복죽", name: "섭지해녀의집", query: "섭지해녀의집 성산", perks: ["chair"],
    area: { ko: "서귀포 성산읍 · 섭지코지", en: "Seongsan, Seogwipo (Seopjikoji)", ja: "西帰浦・城山邑（ソプチコジ）", zh: "西歸浦 城山邑（涉地可支）" } },
  { dish: "옥돔구이", name: "어부촌", query: "어부촌 서귀포", perks: ["chair", "dishes"],
    area: { ko: "서귀포 시내", en: "Seogwipo city", ja: "西帰浦市内", zh: "西歸浦市區" } },
  { dish: "옥돔구이", name: "중문고등어쌈밥", query: "중문고등어쌈밥", perks: ["chair", "dishes", "noMinimum"],
    area: { ko: "서귀포 중문", en: "Jungmun, Seogwipo", ja: "西帰浦・中文", zh: "西歸浦 中文" } },
  { dish: "갈치국", name: "한라식당", query: "한라식당 제주시 갈치국", perks: ["chair"],
    area: { ko: "제주시", en: "Jeju City", ja: "済州市", zh: "濟州市" } },
  { dish: "성게국", name: "제주해물밥", query: "제주해물밥", perks: ["chair", "dishes"],
    area: { ko: "제주시 · 공항 근처 바닷가", en: "Jeju City, seaside near the airport", ja: "済州市・空港近くの海辺", zh: "濟州市 機場附近海邊" } },
  { dish: "보말죽", name: "중문 수두리 보말칼국수", query: "중문 수두리 보말칼국수", perks: ["chair"],
    area: { ko: "서귀포 중문", en: "Jungmun, Seogwipo", ja: "西帰浦・中文", zh: "西歸浦 中文" },
    note: { ko: "폴레 4.3점(122명) · 보말죽 · 보말칼국수, 테이블링으로 원격 줄서기", en: "Polle 4.3 (122 ratings); bomal porridge and noodles; remote queue via Tabling", ja: "Polle 4.3点（122人）・ボマルがゆ・ボマルカルグクス、Tablingで遠隔順番待ち", zh: "Polle 4.3分（122人）・海螺粥、海螺刀削麵，可用 Tabling 遠端排隊" } },
  { dish: "보말칼국수", name: "옥돔식당", query: "옥돔식당 모슬포", perks: ["chair", "dishes"],
    area: { ko: "서귀포 대정읍 · 모슬포", en: "Moseulpo, Daejeong", ja: "大静邑・モスルポ", zh: "大靜邑 摹瑟浦" } },
  { dish: "고기국수", name: "제주 도도리고기국수", query: "도도리고기국수 제주", perks: ["chair"],
    area: { ko: "제주시 · 공항 근처", en: "Jeju City, near the airport", ja: "済州市・空港の近く", zh: "濟州市 近機場" } },
  { dish: "보말칼국수", name: "제주에가면", query: "제주에가면 탑동", perks: ["chair"],
    area: { ko: "제주시 탑동 · 공항 근처", en: "Tapdong, Jeju City (near the airport)", ja: "済州市・塔洞（空港の近く）", zh: "濟州市 塔洞（近機場）" } },
  { dish: "고등어구이 · 조림", name: "착한집", query: "착한집 제주 오라", perks: ["chair"],
    area: { ko: "제주시 오라동", en: "Ora-dong, Jeju City", ja: "済州市・吾羅洞", zh: "濟州市 吾羅洞" },
    note: { ko: "조림집이지만 고등어구이가 있어요(후기)", en: "A braised-fish place that also serves grilled mackerel (reviews)", ja: "煮付けのお店だけど焼きサバもあるよ（レビュー）", zh: "燉魚店，也有烤鯖魚（評論）" } },
  { dish: "고등어구이 · 조림", name: "함덕고등어쌈밥", query: "함덕고등어쌈밥", perks: ["chair", "dishes"],
    area: { ko: "제주시 조천읍 · 함덕해수욕장 앞", en: "Across from Hamdeok Beach", ja: "咸徳海水浴場の前", zh: "咸德海水浴場對面" },
    note: { ko: "묵은지 고등어 조림 · 옥돔구이. 엘리베이터가 있어 유모차도 편해요", en: "Braised mackerel with aged kimchi and grilled tilefish. Elevator, easy with a stroller", ja: "古漬けキムチのサバ煮・アマダイ焼き。エレベーターがあってベビーカーも楽", zh: "陳年泡菜燉鯖魚、烤馬頭魚。有電梯，推嬰兒車也方便" } },
  { dish: "각재기국", name: "돌하르방식당", query: "돌하르방식당 각재기국", perks: [],
    area: { ko: "제주시 일도이동", en: "Ildo 2-dong, Jeju City", ja: "済州市・一徒二洞", zh: "濟州市 一徒二洞" },
    note: { ko: "간이 세지 않고 국물이 말끔하다는 후기. 아기 의자는 확인 못 했어요", en: "Reviews say the broth is clean and not salty. High chair not confirmed", ja: "味が濃くなくスープがすっきりというレビュー。ベビーチェアは未確認", zh: "評論說湯頭清爽不鹹。兒童椅未確認" } },
  { dish: "각재기국", name: "앞뱅디식당", query: "앞뱅디식당", perks: [], since: 1997,
    area: { ko: "제주시 연동 · 공항 근처", en: "Yeon-dong, Jeju City (near the airport)", ja: "済州市・蓮洞（空港の近く）", zh: "濟州市 蓮洞（近機場）" },
    note: { ko: "1997년부터 한 각재기국집. 아기 의자는 확인 못 했어요", en: "A gakjaegi-guk place since 1997. High chair not confirmed", ja: "1997年からのカクチェギクッのお店。ベビーチェアは未確認", zh: "1997年開業的竹莢魚湯老店。兒童椅未確認" } },
  { dish: "맑은 해장국", name: "태진해장국", query: "태진해장국 제주", perks: [],
    area: { ko: "제주시", en: "Jeju City", ja: "済州市", zh: "濟州市" },
    note: { ko: "작은 크기 '어린이 해장국'이 메뉴에 있다는 정보가 있어요. 아기 의자는 확인 못 했어요", en: "Reportedly has a small 'kids' haejangguk' on the menu. High chair not confirmed", ja: "小さめの「子どもヘジャンクク」があるという情報あり。ベビーチェアは未確認", zh: "據說菜單上有小份「兒童解酒湯」。兒童椅未確認" } },
  { dish: "맑은 해장국", name: "함덕골목", query: "함덕골목 해장국", perks: [],
    area: { ko: "제주시 조천읍 · 함덕", en: "Hamdeok, Jocheon (Jeju City)", ja: "済州市・咸徳", zh: "濟州市 咸德" },
    note: { ko: "다대기를 빼 달라고 하면 맑은 국물로 줘요(후기). 아기 의자는 확인 못 했어요", en: "Ask for no dadaegi and you get clear broth (reviews). High chair not confirmed", ja: "タデギ抜きを頼むと澄んだスープに（レビュー）。ベビーチェアは未確認", zh: "說不要辣醬就會給清湯（評論）。兒童椅未確認" } },
  { dish: "메밀 국수", name: "저지면옥 본점", query: "저지면옥 본점 한경면", perks: ["chair"],
    area: { ko: "제주시 한경면 저지리", en: "Jeoji, Hangyeong (Jeju City)", ja: "済州市・翰京面楮旨里", zh: "濟州市 翰京面 楮旨里" },
    note: { ko: "어른 식사를 시키면 36개월 미만 아기에게 곰탕 무료", en: "Order an adult meal and babies under 36 months get free beef bone soup", ja: "大人の食事を頼むと36か月未満の赤ちゃんにコムタン無料", zh: "點大人餐點，36個月以下寶寶可免費獲得牛骨湯" } },
  { dish: "메밀 국수", name: "저지면옥 구제주점", query: "저지면옥 구제주점", perks: ["chair"],
    area: { ko: "제주시 구산로 · 구제주", en: "Old downtown Jeju City (Gusan-ro)", ja: "済州市・旧済州（クサン路）", zh: "濟州市 舊濟州（九山路）" },
    note: { ko: "본점의 분점. 36개월 미만 아기 곰탕 무료, 36개월부터 어린이 메뉴(한우 양지 곰탕 + 간장 달걀밥) 7,900원. 저녁 8시까지, 화요일 쉬어요", en: "Branch of the main shop. Free beef bone soup for babies under 36 months; kids' menu (beef soup with soy-sauce egg rice) 7,900 won from 36 months. Open till 8 pm, closed Tuesdays", ja: "本店の支店。36か月未満の赤ちゃんはコムタン無料、36か月からお子さまメニュー（韓牛コムタン＋醤油卵ごはん）7,900ウォン。夜8時まで、火曜定休", zh: "總店的分店。36個月以下寶寶牛骨湯免費，36個月起兒童餐（韓牛牛骨湯＋醬油蛋拌飯）7,900韓元。營業到晚上8點，週二公休" } },
  { dish: "고기국수", name: "영해식당", query: "영해식당 서귀포", perks: [], since: 1954,
    area: { ko: "서귀포시", en: "Seogwipo", ja: "西帰浦市", zh: "西歸浦市" },
    note: { ko: "도민이 아끼는 노포(에스콰이어). 고기국수 · 몸국. 아기 의자는 확인 못 했어요", en: "A locals' favorite old shop (Esquire). Pork noodle soup and momguk. High chair not confirmed", ja: "地元で愛される老舗（エスクァイア）。コギグクス・モムクク。ベビーチェアは未確認", zh: "當地人喜愛的老店（Esquire）。豬肉麵、海藻湯。兒童椅未確認" } },
  { dish: "메밀 국수", name: "돈물국수", query: "돈물국수 제주", perks: [], since: 0,
    area: { ko: "제주시 · 제주항 근처", en: "Jeju City, near Jeju Port", ja: "済州市・済州港の近く", zh: "濟州市 濟州港附近" },
    note: { ko: "도민이 아끼는 노포(에스콰이어). 꿩메밀칼국수, 여름엔 검은콩국수. 아기 의자는 확인 못 했어요", en: "A locals' favorite old shop (Esquire). Pheasant buckwheat noodle soup; black-bean noodles in summer. High chair not confirmed", ja: "地元で愛される老舗（エスクァイア）。キジそばカルグクス、夏は黒豆コングクス。ベビーチェアは未確認", zh: "當地人喜愛的老店（Esquire）。野雞蕎麥刀削麵，夏天有黑豆冷麵。兒童椅未確認" } },
  { dish: "회", name: "광어다", query: "광어다 표선", perks: [],
    area: { ko: "서귀포 표선면 · 바다 앞", en: "Pyoseon, Seogwipo (seafront)", ja: "西帰浦・表善面（海の前）", zh: "西歸浦 表善面（海邊）" },
    note: { ko: "다이닝코드 4.6점(20명) · 가족 외식 9 · 아이 동반 5 후기, 깔끔. 아이는 광어미역국 · 광어탕수어. 아기 의자는 확인 못 했어요", en: "DiningCode 4.6 (20 ratings), 9 family and 5 with-kids visits, clean. Kids: flatfish seaweed soup and sweet-and-sour fish. High chair not confirmed", ja: "DiningCode 4.6点（20人）・家族の外食9・子ども連れ5、清潔。子どもにはヒラメわかめスープ・ヒラメの酢豚風。ベビーチェアは未確認", zh: "DiningCode 4.6分（20人）・家庭聚餐9、親子5則評論，乾淨。孩子可吃比目魚海帶湯、糖醋比目魚。兒童椅未確認" } },
  { dish: "회", name: "수눌음", query: "수눌음 모슬포", perks: [],
    area: { ko: "서귀포 대정읍 · 모슬포항", en: "Moseulpo Port, Daejeong", ja: "西帰浦・大静邑（モスルポ港）", zh: "西歸浦 大靜邑（摹瑟浦港）" },
    note: { ko: "다이닝코드 4.6점(15명) · 회 세트마다 맑은 지리탕, 고등어구이도 있어요 · 개별룸 후기. 아기 의자는 확인 못 했어요", en: "DiningCode 4.6 (15 ratings); every sashimi set comes with clear fish soup (jiri), grilled mackerel too; private room mentioned. High chair not confirmed", ja: "DiningCode 4.6点（15人）・刺身セットに澄んだ魚スープ（チリ）付き、焼きサバも・個室のレビュー。ベビーチェアは未確認", zh: "DiningCode 4.6分（15人）・每份生魚片套餐附清魚湯，也有烤鯖魚・有包廂評論。兒童椅未確認" } },
  { dish: "초밥", name: "애월연어", query: "애월연어 애월", perks: ["chair"],
    area: { ko: "제주시 애월읍 유수암리", en: "Yusuam, Aewol (Jeju City)", ja: "済州市・涯月邑", zh: "濟州市 涯月邑" },
    note: { ko: "다이닝코드 4.9점(15명) · 어린이 정식(연어 · 소고기 주먹밥), 프라이빗 룸 · 넓은 테이블 자리, 회전초밥 아님", en: "DiningCode 4.9 (15 ratings); kids' set meals (salmon or beef rice balls), private room and roomy tables, not conveyor-belt", ja: "DiningCode 4.9点（15人）・お子さま定食（サーモン・牛肉おにぎり）、個室・広いテーブル席、回転寿司ではない", zh: "DiningCode 4.9分（15人）・兒童套餐（鮭魚、牛肉飯糰），有包廂和寬敞桌位，不是迴轉壽司" } },
  { dish: "초밥", name: "스시도모다찌 칠성점", query: "스시도모다찌 칠성점", perks: [],
    area: { ko: "제주시 관덕로 · 원도심", en: "Gwandeok-ro, old downtown Jeju City", ja: "済州市・観徳路（旧市街）", zh: "濟州市 觀德路（舊城區）" },
    note: { ko: "다이닝코드 4.9점(6명) · 가족 외식 후기 · 와사비 없는 어린이 세트(새우 · 유부 · 계란 · 꽃등심 초밥). 가게가 작고 주차장이 없어 캐치테이블 줄서기 추천. 아기 의자는 확인 못 했어요", en: "DiningCode 4.9 (6 ratings), family reviews; wasabi-free kids' set (shrimp, tofu pocket, egg and beef sushi). Small shop with no parking, so join the CatchTable queue. High chair not confirmed", ja: "DiningCode 4.9点（6人）・家族の外食レビュー・わさび抜きお子さまセット（エビ・いなり・卵・牛ロース寿司）。店が小さく駐車場なし、CatchTableで順番待ちがおすすめ。ベビーチェアは未確認", zh: "DiningCode 4.9分（6人）・家庭聚餐評論・不加芥末的兒童套餐（蝦、豆皮、蛋、牛肉壽司）。店小沒有停車場，建議用 CatchTable 排隊。兒童椅未確認" } },
  { dish: "초밥", name: "황금손가락", query: "황금손가락 초밥 제주", perks: [],
    area: { ko: "제주시 노형 · 1100도로", en: "Nohyeong, on the 1100 Road (Jeju City)", ja: "済州市・老衡（1100道路）", zh: "濟州市 老衡（1100道路）" },
    note: { ko: "다이닝코드 4.0점(8명) · 가족 외식 4 후기 · 어린이 초밥 10개 10,000원, 무료 주차, 밥 먹고 위층 카페에서 차 무료. 아기 의자는 확인 못 했어요", en: "DiningCode 4.0 (8 ratings), 4 family-meal reviews; kids' sushi (10 pieces) 10,000 won, free parking, free tea in the upstairs cafe after eating. High chair not confirmed", ja: "DiningCode 4.0点（8人）・家族の外食4件・お子さま寿司10貫10,000ウォン、無料駐車、食後は上の階のカフェでお茶無料。ベビーチェアは未確認", zh: "DiningCode 4.0分（8人）・家庭聚餐4則評論・兒童壽司10貫10,000韓元，免費停車，飯後可在樓上咖啡廳免費喝茶。兒童椅未確認" } },
];

/**
 * 어린이 혜택이 확인된 식당 · 호텔 뷔페(메뉴 고르기 맨 끝 '🎁 어린이 혜택' 칸). 그 가게 소개 본문에 적힌 혜택만 넣어요
 * (같은 쪽 옆칸에 나오는 다른 가게 혜택은 넣지 않음). 2026-12-02 확인: 식당은 육아 정보 사이트(맘맘),
 * 금호제주리조트는 2026-02 여행 기사, 제주신라호텔은 공식 쪽을 못 열어 숙박 · 정보 사이트 두 곳이 같은 내용인 것만.
 */
/** 어린이 혜택 칸의 묶음: 식당 · 호텔·리조트 뷔페 */
export type BenefitGroup = "restaurant" | "buffet";
export const BENEFIT_GROUPS: BenefitGroup[] = ["restaurant", "buffet"];

export const KID_BENEFIT_PLACES: { group: BenefitGroup; name: string; query: string; area: Localized; benefit: Localized }[] = [
  {
    group: "restaurant", name: "고집돌우럭 제주함덕점", query: "고집돌우럭 제주함덕점",
    area: { ko: "제주시 조천읍 · 함덕", en: "Hamdeok, Jocheon (Jeju City)", ja: "済州市・咸徳", zh: "濟州市 咸德" },
    benefit: {
      ko: "3~5세 키즈 메뉴 무료, 아기 의자 · 유아 식기(예약 때 요청). 기본 반찬에 미역국 · 생선구이",
      en: "Free kids' menu for ages 3–5; high chair and kids' tableware (ask when booking). Side dishes include seaweed soup and grilled fish",
      ja: "3〜5歳のキッズメニュー無料、ベビーチェア・子ども用食器（予約時にお願い）。おかずにわかめスープ・焼き魚",
      zh: "3～5歲兒童餐免費，兒童椅、兒童餐具（訂位時告知）。小菜有海帶湯、烤魚",
    },
  },
  {
    group: "restaurant", name: "중문고등어쌈밥", query: "중문고등어쌈밥",
    area: { ko: "서귀포 중문", en: "Jungmun, Seogwipo", ja: "西帰浦・中文", zh: "西歸浦 中文" },
    benefit: {
      ko: "미취학 아이는 1인 1메뉴를 안 시켜도 돼요. 네이버 쿠폰을 받아 오전에 가면 전복죽 무료. 아기 의자 · 유아 식기",
      en: "Preschoolers needn't order their own dish. Free abalone porridge in the morning with the Naver coupon. High chair and kids' tableware",
      ja: "未就学児は1人1品の注文不要。NAVERクーポンで午前に行くとアワビがゆ無料。ベビーチェア・子ども用食器",
      zh: "學齡前兒童不必各點一份。領 Naver 優惠券上午去，鮑魚粥免費。兒童椅、兒童餐具",
    },
  },
  {
    group: "restaurant", name: "제주 도도리고기국수", query: "도도리고기국수 제주",
    area: { ko: "제주시 · 공항 근처", en: "Jeju City, near the airport", ja: "済州市・空港の近く", zh: "濟州市 近機場" },
    benefit: {
      ko: "어른 국수를 시키면 미취학 아이에게 아기국수 무료. 아기 의자",
      en: "Order an adult noodle bowl and preschoolers get a free baby noodle bowl. High chair",
      ja: "大人の麺を頼むと未就学児にベビー麺が無料。ベビーチェア",
      zh: "點大人的麵，學齡前兒童可免費得到兒童麵。兒童椅",
    },
  },
  {
    group: "restaurant", name: "저지면옥 본점", query: "저지면옥 본점 한경면",
    area: { ko: "제주시 한경면 저지리 · 순메밀", en: "Jeoji, Hangyeong (pure buckwheat noodles)", ja: "済州市・楮旨里（十割そば）", zh: "濟州市 楮旨里（純蕎麥麵）" },
    benefit: {
      ko: "어른 식사를 시키면 36개월 미만 아기에게 곰탕 무료. 아기 의자",
      en: "Order an adult meal and babies under 36 months get free beef bone soup. High chair",
      ja: "大人の食事を頼むと36か月未満の赤ちゃんにコムタン無料。ベビーチェア",
      zh: "點大人餐點，36個月以下寶寶可免費獲得牛骨湯。兒童椅",
    },
  },
  {
    group: "restaurant", name: "저지면옥 구제주점", query: "저지면옥 구제주점",
    area: { ko: "제주시 구산로 · 구제주", en: "Old downtown Jeju City (Gusan-ro)", ja: "済州市・旧済州（クサン路）", zh: "濟州市 舊濟州（九山路）" },
    benefit: {
      ko: "36개월 미만 아기 곰탕 무료, 36개월부터 어린이 메뉴 7,900원. 아기 의자",
      en: "Free beef bone soup for babies under 36 months; kids' menu 7,900 won from 36 months. High chair",
      ja: "36か月未満の赤ちゃんはコムタン無料、36か月からお子さまメニュー7,900ウォン。ベビーチェア",
      zh: "36個月以下寶寶牛骨湯免費，36個月起兒童餐7,900韓元。兒童椅",
    },
  },
  {
    group: "restaurant", name: "한마음정육식당 제주이도점", query: "한마음정육식당 제주이도점",
    area: { ko: "제주시 이도동 · 고깃집", en: "Ido-dong, Jeju City (meat restaurant)", ja: "済州市・二徒洞（焼肉店）", zh: "濟州市 二徒洞（烤肉店）" },
    benefit: {
      ko: "어린이 놀이방(정글짐 · 트램펄린, 4~9세)",
      en: "Kids' playroom with a jungle gym and trampoline (ages 4–9)",
      ja: "キッズルーム（ジャングルジム・トランポリン、4〜9歳）",
      zh: "兒童遊戲室（攀爬架、彈跳床，4～9歲）",
    },
  },
  {
    group: "buffet", name: "금호제주리조트", query: "금호제주리조트",
    area: { ko: "서귀포 남원 · 리조트 조식 뷔페", en: "Namwon, Seogwipo (resort breakfast buffet)", ja: "西帰浦・南元（リゾートの朝食ビュッフェ）", zh: "西歸浦 南元（度假村早餐自助餐）" },
    benefit: {
      ko: "2026년 2월부터 만 7세 이하 미취학 아이 조식 뷔페 무료. 주민등록등본처럼 나이를 알 수 있는 서류를 꼭 챙겨요",
      en: "From Feb 2026, breakfast buffet is free for preschoolers aged 7 and under. Bring an official document showing the child's birth year",
      ja: "2026年2月から7歳以下の未就学児は朝食ビュッフェ無料。生年がわかる公的書類を持って行こう",
      zh: "2026年2月起，7歲以下學齡前兒童早餐自助餐免費。請帶可證明出生年份的正式文件",
    },
  },
  {
    group: "buffet", name: "제주신라호텔 더 파크뷰", query: "제주신라호텔 더파크뷰",
    area: { ko: "서귀포 중문 · 호텔 뷔페", en: "Jungmun, Seogwipo (hotel buffet)", ja: "西帰浦・中文（ホテルビュッフェ）", zh: "西歸浦 中文（飯店自助餐）" },
    benefit: {
      ko: "36개월 이하 무료, 37개월~만 12세는 어른보다 싼 어린이 요금(요금은 자주 바뀌니 호텔에 확인)",
      en: "Free up to 36 months; ages 37 months–12 pay a lower child rate (prices change often, check with the hotel)",
      ja: "36か月以下は無料、37か月〜12歳は大人より安い子ども料金（料金はよく変わるのでホテルに確認）",
      zh: "36個月以下免費，37個月～12歲適用比成人便宜的兒童價（價格常變動，請向飯店確認）",
    },
  },
  {
    // 출처: 제주신화월드 공식 누리집 '랜딩 다이닝' 요금표 · '맘을 위한 마음' 임산부 혜택(2026-12-02 확인)
    group: "buffet", name: "제주신화월드 랜딩 다이닝", query: "제주신화월드 랜딩 다이닝",
    area: { ko: "서귀포 안덕면 · 리조트 뷔페", en: "Andeok, Seogwipo (resort buffet)", ja: "西帰浦・安徳面（リゾートのビュッフェ）", zh: "西歸浦 安德面（度假村自助餐）" },
    benefit: {
      ko: "어른 1명당 6세 이하 1명 무료(2027년 1월부터는 3세 이하), 7~12세는 어린이 요금. 임산부는 뷔페 정상가 50% · 일행 5명까지 20% 할인(조식 제외, 임신 확인 서류 필요)",
      en: "One child aged 6 or under eats free per adult (3 or under from Jan 2027); ages 7–12 pay a child rate. Pregnant guests get 50% off the regular buffet price and up to 5 companions 20% off (not breakfast; bring proof of pregnancy)",
      ja: "大人1人につき6歳以下1人無料（2027年1月からは3歳以下）、7〜12歳は子ども料金。妊婦さんはビュッフェ正規料金50%引き・同行者5人まで20%引き（朝食は除く、妊娠を証明する書類が必要）",
      zh: "每位成人可帶1名6歲以下兒童免費（2027年1月起改為3歲以下），7～12歲適用兒童價。孕婦自助餐原價5折，同行最多5人8折（早餐除外，須攜帶懷孕證明）",
    },
  },
];

/**
 * 트윈쉽스 참고자료(R1, 2026-11-26) 1절 '공식 링크 — 바뀌는 정보는 여기서만 확인'의 주소.
 * 운항 · 바다 날씨 · 개방 여부는 화면에 추측해서 적지 않고 이 링크로 보내요.
 */
export const REF_LINKS = {
  ferryStatus: "https://komsa.or.kr/prog/pssgCurState/kor/sub03_0202/list.do?jbcd=G", // 한국해양교통안전공단 제주 운항현황
  seaWeather: "https://www.weather.go.kr/w/ocean/forecast/sea-forecast.do", // 기상청 바다날씨
  tide: "https://www.khoa.go.kr/oceangrid/khoa/intro.do", // 국립해양조사원 바다누리(물때)
  visitjeju: "https://www.visitjeju.net/", // 제주관광공사 비짓제주
  sunrise: "https://astro.kasi.re.kr/life/pageView/9", // 한국천문연구원 일출일몰시각계산
  jejueo: "https://www.jeju.go.kr/jejueo/index.htm", // 제주어왓(제주어대사전)
  jejueoArchive: "https://www.jeju.go.kr/jedu/map/record.htm", // 페우다 제주어 아카이브(마을별 구술 자료)
  dolphinLaw: "https://law.go.kr/LSW/lsRvsRsnListP.do?lsId=010298&chrClsCd=010102", // 국가법령정보센터 해양생태계법 개정이유(돌고래 과태료 근거)
  jejuGov: "https://www.jeju.go.kr/", // 제주특별자치도(마을어장 · 해루질 안내)
} as const;

/** 공식 안내 링크. 참고자료(트윈쉽스 R1) 1절 주소를 씁니다. href 가 null 이면 아직 주소를 정하지 못한 자리입니다(지어내지 않음). */
export const OFFICIAL_LINKS: { id: "visitjeju" | "ferry" | "kma" | "kasi" | "khoa"; href: string | null }[] = [
  { id: "ferry", href: REF_LINKS.ferryStatus },
  { id: "kma", href: REF_LINKS.seaWeather },
  { id: "visitjeju", href: REF_LINKS.visitjeju },
  { id: "kasi", href: REF_LINKS.sunrise },
  // 물때(조석)는 참고자료 1절에 없지만 갯바위 · 포구 안전에 필요해 국립해양조사원 바다누리를 남겨 둡니다.
  { id: "khoa", href: REF_LINKS.tide },
];

/** 제주어 더 알아보기 — 공식 안내 칸이 아니라 낱말 카드의 '해녀 삼춘 이야기' 아래에 글로 적어요 */
export const JEJUEO_LINKS: { id: "jejueo" | "jejueoArchive"; href: string }[] = [
  { id: "jejueo", href: REF_LINKS.jejueo },
  { id: "jejueoArchive", href: REF_LINKS.jejueoArchive },
];

// 실사 AI 영상이 있는 이야기 — 있으면 그림 영상 대신 이 파일을 틀어요(자막 · 'AI 생성' 표시는 영상에 박혀 있음).
// 불턱 · 물질: 목소리를 ffmpeg 로 낮추고 떨림을 넣어 할머니 느낌. 테왁 · 구쟁기: 조금 높이고 또렷하게 해 활기찬 젊은 목소리.
export const REAL_STORY_VIDEOS: Partial<Record<StoryId, string>> = {
  bulteok: "/haenyeo-video/bulteok.mp4",
  tewak: "/haenyeo-video/tewak.mp4",
  gujaengi: "/haenyeo-video/gujaengi.mp4",
  muljil: "/haenyeo-video/muljil.mp4",
};

/** 영상 번역 자막(영 · 일 · 중). 한국어 자막은 영상에 박혀 있어 한국어 화면엔 없어요(null). 파일: 영상이름.언어.vtt */
export const CAPTION_LABEL: Record<Exclude<Lang, "ko">, string> = { en: "English", ja: "日本語", zh: "中文" };
export function storyCaption(video: string, lang: Lang): string | null {
  return lang === "ko" ? null : video.replace(/\.mp4$/, `.${lang}.vtt`);
}
