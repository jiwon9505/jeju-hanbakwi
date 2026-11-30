// 꼬마 탐험대 첫 화면의 임시 자료.
// 명소 소개글은 api/data/sample_spots.json(샘플 관광지)에서 옮겼습니다.
// 배편 시간·요금처럼 자주 바뀌는 정보는 지어내지 않고 공식 페이지 링크로만 안내합니다.
// 서버(api)에 해안 명소 주소가 생기면 이 파일 대신 lib/api.ts 로 불러옵니다.
import type { CrewId, RegionKey, SeaWord, Spot } from "./explorer-types";

export const REGION_ORDER: RegionKey[] = ["north", "east", "south", "west"];

export const SPOTS: Record<RegionKey, Spot[]> = {
  north: [
    { name: "이호테우해수욕장", kind: "beach", area: "제주시 이호일동", x: 118, y: 28, overview: "빨간색과 흰색 말 모양 등대로 알려진 해변입니다. 해 질 무렵 노을 사진을 찍으러 많이 찾습니다." },
    { name: "도두봉", kind: "sight", area: "제주시 도두일동", x: 134, y: 22, overview: "공항 옆 바닷가에 있는 낮은 오름입니다. 10분이면 올라 비행기가 뜨고 내리는 모습과 바다 전망을 볼 수 있습니다." },
    { name: "용두암", kind: "sight", area: "제주시 용담이동", x: 152, y: 20, overview: "용이 머리를 든 모양의 바위입니다. 공항에서 가까워 여행 첫날이나 마지막 날 잠깐 들르기 좋습니다." },
    { name: "함덕해수욕장", kind: "beach", area: "제주시 조천읍", x: 206, y: 24, overview: "맑고 얕은 바다와 서우봉 산책로가 이어지는 해변입니다. 해변 앞에 카페가 많아 쉬어 가기 좋습니다." },
  ],
  east: [
    { name: "월정리해변", kind: "beach", area: "제주시 구좌읍", x: 262, y: 40, overview: "밝은 물빛과 해변 카페 거리로 알려진 곳입니다. 바다를 보며 쉬고 해안도로를 따라 달려 보기 좋습니다." },
    { name: "우도", kind: "island", area: "제주시 우도면", x: 324, y: 40, word: "구쟁기", mission: "테왁", overview: "성산항에서 배를 타고 들어가는 섬입니다. 해안도로를 한 바퀴 돌며 하얀 해변과 등대를 둘러봅니다. 배편은 공식 안내에서 확인하세요." },
    { name: "성산일출봉", kind: "sight", area: "서귀포시 성산읍", x: 305, y: 75, word: "테왁", mission: "물질", overview: "바다 위로 솟은 분화구에 올라 일출을 보는 제주의 대표 명소입니다. 정상까지 계단길로 30분쯤 걸리며 유네스코 세계자연유산입니다." },
    { name: "섭지코지", kind: "sight", area: "서귀포시 성산읍", x: 300, y: 92, overview: "바다로 길게 뻗은 해안 언덕을 따라 걷는 산책로입니다. 등대와 성산일출봉이 한눈에 들어와 사진 찍기 좋습니다." },
    { name: "표선해수욕장", kind: "beach", area: "서귀포시 표선면", x: 268, y: 128, overview: "썰물 때 둥글고 넓은 모래밭이 드러나는 해변입니다. 물이 얕고 잔잔해 아이와 물놀이하기 좋습니다." },
  ],
  south: [
    { name: "용머리해안", kind: "sight", area: "서귀포시 안덕면", x: 78, y: 136, overview: "파도가 깎은 층층의 사암 절벽을 따라 걷는 해안입니다. 물때와 날씨에 따라 출입이 제한되니 미리 확인해야 합니다." },
    { name: "중문색달해수욕장", kind: "beach", area: "서귀포시 색달동", x: 114, y: 146, overview: "여러 색 모래와 높은 파도로 서핑하는 사람이 많은 해변입니다. 중문 관광단지와 가까워 함께 둘러보기 좋습니다." },
    { name: "대포 주상절리대", kind: "sight", area: "서귀포시 중문동", x: 142, y: 148, overview: "육각형 돌기둥이 병풍처럼 늘어선 해안 절벽입니다. 전망대에서 파도가 기둥에 부딪히는 모습을 볼 수 있습니다." },
    { name: "외돌개", kind: "sight", area: "서귀포시 서홍동", x: 172, y: 153, overview: "바다 한가운데 홀로 선 바위기둥입니다. 올레길 해안 산책로를 따라 걸으며 절벽과 바다 풍경을 봅니다." },
    { name: "정방폭포", kind: "sight", area: "서귀포시 동홍동", x: 188, y: 152, overview: "폭포수가 바다로 바로 떨어지는 보기 드문 해안 폭포입니다. 계단을 내려가면 폭포 가까이에서 물보라를 느낄 수 있습니다." },
    { name: "쇠소깍", kind: "sight", area: "서귀포시 하효동", x: 208, y: 149, overview: "민물과 바닷물이 만나는 깊은 물웅덩이 계곡입니다. 전통 배 테우나 카약 체험으로 계곡을 가까이에서 볼 수 있습니다." },
  ],
  west: [
    { name: "한담해안산책로", kind: "sight", area: "제주시 애월읍", x: 76, y: 44, overview: "애월 바다를 바로 옆에 두고 걷는 해안 산책로입니다. 주변 카페에서 바다를 보며 쉬어 가기 좋습니다." },
    { name: "곽지해수욕장", kind: "beach", area: "제주시 애월읍", x: 62, y: 42, overview: "넓은 모래밭과 차가운 용천수 노천탕이 있는 해변입니다. 서쪽 해안도로 드라이브 중에 들르기 좋습니다." },
    { name: "협재해수욕장", kind: "beach", area: "제주시 한림읍", x: 40, y: 52, word: "갯것", mission: "바당", overview: "에메랄드빛 얕은 바다와 흰 모래, 건너편 비양도 풍경으로 사랑받는 해변입니다. 물이 얕아 아이와 놀기에도 좋습니다." },
    { name: "수월봉", kind: "sight", area: "제주시 한경면", x: 20, y: 90, overview: "제주 서쪽 끝의 낮은 봉우리입니다. 화산재가 쌓인 절벽 지층과 차귀도로 지는 노을을 볼 수 있습니다." },
    { name: "모슬포항", kind: "port", area: "서귀포시 대정읍", x: 50, y: 122, word: "불턱", mission: "불턱", overview: "겨울 방어로 유명한 항구입니다. 송악산과 마라도 여객선 터미널이 가까워 함께 들르기 좋습니다." },
    { name: "송악산 둘레길", kind: "sight", area: "서귀포시 대정읍", x: 62, y: 132, overview: "바다 절벽을 따라 한 바퀴 도는 둘레길입니다. 가파르지 않고 마라도와 산방산이 보이는 풍경이 이어집니다." },
    { name: "마라도", kind: "island", area: "서귀포시 대정읍", x: 66, y: 164, overview: "우리나라 가장 남쪽의 작은 섬입니다. 배로 들어가 한 시간쯤이면 섬 둘레를 한 바퀴 걸을 수 있습니다." },
  ],
};

export const WORDS: SeaWord[] = [
  {
    word: "불턱", roman: "bulteok", say: "[불턱]", place: "모슬포항", tone: "coral",
    meaning: { ko: "해녀가 물질 앞뒤로 불을 쬐며 쉬던, 돌담을 두른 자리", en: "A stone-walled spot where haenyeo warmed up by a fire before and after diving", ja: "海女が潜る前後に火にあたって休んだ、石垣で囲まれた場所", zh: "海女潛水前後烤火休息、以石牆圍起的地方" },
    story: "차가운 바다에서 나온 해녀 삼춘들은 바람을 막는 돌담 안에 불을 피워 몸을 녹였어요. 옷을 갈아입고 오늘 바다가 어땠는지 이야기를 나누던 쉼터예요.",
  },
  {
    word: "테왁", roman: "tewak", say: "[테왁]", place: "성산일출봉 앞바다", tone: "yellow",
    meaning: { ko: "물 위에서 몸을 기대어 쉬는 둥근 뜸", en: "A round float haenyeo hold onto to rest on the water", ja: "海女が水面でつかまって休む丸い浮き", zh: "海女在水面上抓著休息的圓形浮球" },
    story: "해녀는 테왁을 붙잡고 물 위에 떠서 숨을 골라요. 딴 해산물은 테왁 아래에 단 그물 자루, 망사리에 담아요. 옛날에는 박을 말려 테왁을 만들었어요.",
  },
  {
    word: "구쟁기", roman: "gujaengi", say: "[구쟁기]", place: "우도", tone: "mint",
    meaning: { ko: "‘소라’를 부르는 제주말", en: "The Jeju word for turban shell (sora)", ja: "サザエ(소라)を指す済州のことば", zh: "濟州話的「海螺（蠑螺）」" },
    story: "해녀는 숨을 꾹 참고 바닷속으로 들어가 바위 틈의 구쟁기를 찾아요. 숨이 차면 물 위로 올라와 휘— 숨비소리를 내고, 다시 바닷속으로 들어가요.",
  },
  {
    word: "갯것", roman: "gaetgeot", say: "[갣껃]", place: "협재해수욕장", tone: "lime",
    meaning: { ko: "바닷가(갯가)에서 나는 해산물", en: "Seafood found along the seashore", ja: "海辺(磯)でとれる海の幸", zh: "海邊採得的海產" },
    story: "물이 빠지면 바닷가 돌 틈에 작은 갯것들이 모습을 드러내요. 마을 어장은 해녀 삼춘들이 가꾸는 바다 밭이라, 우리는 눈으로만 보고 그대로 두어요.",
  },
];

/** 크루를 누르면 읽어 줄 제주어 인사. 캐릭터마다 목소리 높이(pitch)·빠르기(rate)를 다르게 둡니다. */
export const CREW_SPEECH: Record<CrewId, { name: string; text: string; pitch: number; rate: number }> = {
  tewagi: { name: "테왁이", text: "혼저 옵서예!", pitch: 1.25, rate: 1.0 },
  gujaengi: { name: "구쟁이", text: "동그라미 세모는, 바당!", pitch: 1.5, rate: 1.05 },
  sungsungi: { name: "숭숭이", text: "길은 내가 알아!", pitch: 0.8, rate: 0.9 },
  sumbi: { name: "숨비", text: "휘이~ 모여라!", pitch: 1.6, rate: 1.1 },
};

export const CREW_ORDER: CrewId[] = ["tewagi", "gujaengi", "sungsungi", "sumbi"];

/** 공식 안내 링크. href 가 null 이면 아직 주소를 정하지 못한 자리입니다(지어내지 않음). */
export const OFFICIAL_LINKS: { id: "visitjeju" | "ferry" | "khoa" | "kma"; href: string | null }[] = [
  { id: "visitjeju", href: "https://www.visitjeju.net" },
  { id: "ferry", href: null },
  { id: "khoa", href: "https://www.khoa.go.kr/oceangrid/khoa/intro.do" },
  { id: "kma", href: "https://www.weather.go.kr" },
];
