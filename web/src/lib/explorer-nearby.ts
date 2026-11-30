// 해안 명소 근처의 어린이 체험장·박물관 — 동선 짜기용.
// 장소와 한국어 소개는 api/data/sample_spots.json(샘플 관광지)에서 골랐고,
// 거리(km)는 그 자료의 좌표로 잰 '직선거리'입니다(길로 가는 거리·시간이 아님).
// 운영 시간·요금·이용 나이는 지어내지 않습니다. 화면에서 공식 안내를 보라고 안내합니다.
import type { Lang, Localized } from "./explorer-types";

export type KidPlaceId =
  | "nexon" | "jejuMuseum" | "maze" | "manjanggul" | "aqua" | "bunker" | "folk" | "aero"
  | "teddy" | "yeomiji" | "cheonjiyeon" | "jungseop" | "hueree" | "park981" | "hallim" | "modernArt";

export interface KidPlace {
  name: Localized;
  kind: "museum" | "play";
  area: Localized;
  desc: Localized;
}

/** 고유 이름: 한국어 · 로마자 · 가타카나(중국어 화면은 로마자) — explorer-data 와 같은 규칙 */
function sound(ko: string, roman: string, kana: string): Localized {
  return { ko, en: roman, ja: kana, zh: roman };
}

export const KID_PLACES: Record<KidPlaceId, KidPlace> = {
  nexon: {
    name: sound("넥슨컴퓨터박물관", "Nexon Computer Museum", "ネクソン・コンピューター博物館"), kind: "museum",
    area: sound("제주시 노형동", "Nohyeong-dong, Jeju-si", "チェジュ市 ノヒョン洞"),
    desc: { ko: "컴퓨터와 게임의 역사를 직접 만지고 해 보며 둘러보는 박물관이에요.", en: "A museum where you can touch and play your way through the history of computers and games.", ja: "コンピューターとゲームの歴史に、実際にさわって遊べる博物館です。", zh: "可以親手摸、親自玩，認識電腦和遊戲歷史的博物館。" },
  },
  jejuMuseum: {
    name: sound("국립제주박물관", "Jeju National Museum", "チェジュ国立博物館"), kind: "museum",
    area: sound("제주시 건입동", "Geonip-dong, Jeju-si", "チェジュ市 コニプ洞"),
    desc: { ko: "제주의 역사와 문화를 보여 주는 박물관으로, 어린이 체험 전시실도 있어요.", en: "A museum of Jeju's history and culture, with a hands-on room for children.", ja: "済州の歴史と文化を紹介する博物館で、子ども体験展示室もあります。", zh: "介紹濟州歷史與文化的博物館，也有兒童體驗展示室。" },
  },
  maze: {
    name: sound("김녕미로공원", "Gimnyeong Maze Park", "キムニョン迷路公園"), kind: "play",
    area: sound("제주시 구좌읍", "Gujwa-eup, Jeju-si", "チェジュ市 クジャ邑"),
    desc: { ko: "나무 울타리로 만든 미로를 빠져나오는 체험 공원이에요.", en: "A park where you find your way out of a maze made of tree hedges.", ja: "木の垣根でできた迷路から抜け出す体験公園です。", zh: "從樹籬圍成的迷宮中找出路的體驗公園。" },
  },
  manjanggul: {
    name: sound("만장굴", "Manjanggul Lava Tube", "マンジャングル"), kind: "play",
    area: sound("제주시 구좌읍", "Gujwa-eup, Jeju-si", "チェジュ市 クジャ邑"),
    desc: { ko: "용암이 흘러 만든 긴 동굴로, 안은 일 년 내내 서늘해서 비 오는 날에도 좋아요.", en: "A long cave made by flowing lava. It stays cool all year, so it is good even on rainy days.", ja: "溶岩が流れてできた長い洞窟で、一年中ひんやりしていて雨の日にも行けます。", zh: "熔岩流動形成的長洞窟，一年四季都很涼爽，下雨天也能去。" },
  },
  aqua: {
    name: sound("아쿠아플라넷 제주", "Aqua Planet Jeju", "アクアプラネット・チェジュ"), kind: "museum",
    area: sound("서귀포시 성산읍", "Seongsan-eup, Seogwipo-si", "ソギポ市 ソンサン邑"),
    desc: { ko: "큰 수조와 바다 생물 전시, 공연을 볼 수 있는 실내 아쿠아리움이에요.", en: "An indoor aquarium with big tanks, sea creatures and shows.", ja: "大きな水槽と海の生き物の展示、ショーが見られる屋内水族館です。", zh: "有大型水族箱、海洋生物展示和表演的室內水族館。" },
  },
  bunker: {
    name: { ko: "빛의 벙커", en: "Bunker de Lumières", ja: "光のバンカー", zh: "Bunker de Lumières" }, kind: "museum",
    area: sound("서귀포시 성산읍", "Seongsan-eup, Seogwipo-si", "ソギポ市 ソンサン邑"),
    desc: { ko: "벽과 바닥 가득 그림과 음악이 펼쳐지는 실내 미디어아트 전시관이에요.", en: "An indoor media-art hall where pictures and music fill the walls and floor.", ja: "壁や床いっぱいに絵と音楽が広がる屋内のメディアアート展示館です。", zh: "牆面和地板滿是畫作與音樂的室內媒體藝術展館。" },
  },
  folk: {
    name: sound("제주민속촌", "Jeju Folk Village", "チェジュ民俗村"), kind: "play",
    area: sound("서귀포시 표선면", "Pyoseon-myeon, Seogwipo-si", "ソギポ市 ピョソン面"),
    desc: { ko: "옛 제주의 초가와 마을 모습을 재현한 민속 마을이에요.", en: "A folk village that recreates old Jeju thatched houses and village life.", ja: "昔の済州のわらぶき屋根の家や村の様子を再現した民俗村です。", zh: "重現昔日濟州茅草屋和村落樣貌的民俗村。" },
  },
  aero: {
    name: sound("제주항공우주박물관", "Jeju Aerospace Museum", "チェジュ航空宇宙博物館"), kind: "museum",
    area: sound("서귀포시 안덕면", "Andeok-myeon, Seogwipo-si", "ソギポ市 アンドク面"),
    desc: { ko: "비행기와 우주를 주제로 한 큰 박물관으로, 체험 시설이 많아요.", en: "A big museum about airplanes and space, with lots of hands-on activities.", ja: "飛行機と宇宙がテーマの大きな博物館で、体験施設がたくさんあります。", zh: "以飛機和宇宙為主題的大型博物館，有很多體驗設施。" },
  },
  teddy: {
    name: sound("테디베어뮤지엄", "Teddy Bear Museum", "テディベア・ミュージアム"), kind: "museum",
    area: sound("서귀포시 색달동", "Saekdal-dong, Seogwipo-si", "ソギポ市 セクタル洞"),
    desc: { ko: "곰 인형으로 세계 명소와 역사 장면을 꾸민 실내 전시관이에요.", en: "An indoor museum where teddy bears recreate famous places and moments in history.", ja: "クマのぬいぐるみで世界の名所や歴史の場面を表した屋内展示館です。", zh: "用泰迪熊重現世界名勝和歷史場景的室內展館。" },
  },
  yeomiji: {
    name: sound("여미지식물원", "Yeomiji Botanical Garden", "ヨミジ植物園"), kind: "play",
    area: sound("서귀포시 색달동", "Saekdal-dong, Seogwipo-si", "ソギポ市 セクタル洞"),
    desc: { ko: "큰 유리 온실 안에 열대 식물이 가득한 식물원이라 비 오는 날에도 좋아요.", en: "A botanical garden with tropical plants in a big glass greenhouse — fine on rainy days too.", ja: "大きなガラスの温室に熱帯植物がいっぱいの植物園で、雨の日にも楽しめます。", zh: "大型玻璃溫室裡滿是熱帶植物的植物園，下雨天也能去。" },
  },
  cheonjiyeon: {
    name: sound("천지연폭포", "Cheonjiyeon Falls", "チョンジヨン瀑布"), kind: "play",
    area: sound("서귀포시 천지동", "Cheonji-dong, Seogwipo-si", "ソギポ市 チョンジ洞"),
    desc: { ko: "평탄한 숲길을 조금 걸으면 만나는 폭포로, 밤에도 조명이 켜져요.", en: "A waterfall at the end of a short, flat forest path. It is lit up at night too.", ja: "平らな森の道を少し歩くと出会える滝で、夜もライトアップされます。", zh: "沿著平坦的林間小路走一小段就能看到的瀑布，晚上也有燈光。" },
  },
  jungseop: {
    name: sound("이중섭미술관", "Lee Jung-seop Art Museum", "イ・ジュンソプ美術館"), kind: "museum",
    area: sound("서귀포시 서귀동", "Seogwi-dong, Seogwipo-si", "ソギポ市 ソギ洞"),
    desc: { ko: "화가 이중섭이 머물던 집 옆에 세운 미술관이에요.", en: "An art museum built next to the house where the painter Lee Jung-seop once lived.", ja: "画家イ・ジュンソプが暮らした家の隣に建てられた美術館です。", zh: "建在畫家Lee Jung-seop曾居住的房子旁邊的美術館。" },
  },
  hueree: {
    name: sound("휴애리 자연생활공원", "Hueree Nature Park", "ヒュエリ自然生活公園"), kind: "play",
    area: sound("서귀포시 남원읍", "Namwon-eup, Seogwipo-si", "ソギポ市 ナムウォン邑"),
    desc: { ko: "계절 꽃 축제가 열리고 동물 먹이 주기 체험도 할 수 있는 공원이에요.", en: "A park with seasonal flower festivals where you can also feed animals.", ja: "季節の花祭りがあり、動物へのえさやり体験もできる公園です。", zh: "會舉辦季節花卉節，也能體驗餵動物的公園。" },
  },
  park981: {
    name: sound("9.81파크", "9.81 Park", "9.81パーク"), kind: "play",
    area: sound("제주시 애월읍", "Aewol-eup, Jeju-si", "チェジュ市 エウォル邑"),
    desc: { ko: "경사로를 중력으로 내려오는 카트를 타는 테마파크예요. 이용 나이·키 조건은 공식 안내를 확인해요.", en: "A theme park where karts roll down slopes by gravity. Check age and height rules on the official site.", ja: "坂道を重力で下るカートに乗れるテーマパークです。年齢・身長の条件は公式案内で確認してね。", zh: "搭乘靠重力滑下坡道的卡丁車主題樂園。年齡和身高限制請查看官方資訊。" },
  },
  hallim: {
    name: sound("한림공원", "Hallim Park", "ハルリム公園"), kind: "play",
    area: sound("제주시 한림읍", "Hallim-eup, Jeju-si", "チェジュ市 ハルリム邑"),
    desc: { ko: "야자수길, 용암동굴, 식물원이 한곳에 모인 공원이에요.", en: "A park with a palm-tree path, lava caves and a botanical garden all in one place.", ja: "ヤシの並木道、溶岩洞窟、植物園がひとつに集まった公園です。", zh: "椰子樹步道、熔岩洞窟和植物園集中在一起的公園。" },
  },
  modernArt: {
    name: sound("제주현대미술관", "Jeju Museum of Contemporary Art", "チェジュ現代美術館"), kind: "museum",
    area: sound("제주시 한경면", "Hangyeong-myeon, Jeju-si", "チェジュ市 ハンギョン面"),
    desc: { ko: "예술인 마을 안에 있는 미술관으로, 전시를 본 뒤 마을을 산책하듯 둘러봐요.", en: "An art museum inside an artists' village — stroll around the village after the exhibition.", ja: "芸術家の村の中にある美術館で、展示のあとは村を散歩するように回れます。", zh: "位於藝術家村內的美術館，看完展覽可以在村子裡散步。" },
  },
};

/**
 * 해안 명소(한국어 이름) → 가까운 체험장·박물관 1~2곳과 직선거리(km).
 * 샘플 자료 좌표로 가장 가까운 곳부터 골랐습니다. 두 번째가 너무 멀면 1곳만 둡니다.
 * 마라도는 가까운 곳이 없어(20km 안팎), 배를 내리는 모슬포 쪽에서 가기 쉬운 항공우주박물관을 둡니다.
 */
export const NEARBY: Record<string, { id: KidPlaceId; km: number }[]> = {
  이호테우해수욕장: [{ id: "nexon", km: 4.0 }, { id: "jejuMuseum", km: 9.1 }],
  도두봉: [{ id: "nexon", km: 4.2 }, { id: "jejuMuseum", km: 7.4 }],
  용두암: [{ id: "jejuMuseum", km: 3.5 }, { id: "nexon", km: 5.6 }],
  함덕해수욕장: [{ id: "maze", km: 9.5 }, { id: "manjanggul", km: 9.6 }],
  월정리해변: [{ id: "maze", km: 3.1 }, { id: "manjanggul", km: 3.8 }],
  우도: [{ id: "aqua", km: 8.5 }, { id: "bunker", km: 8.9 }],
  성산일출봉: [{ id: "aqua", km: 3.1 }, { id: "bunker", km: 4.5 }],
  섭지코지: [{ id: "aqua", km: 1.0 }, { id: "bunker", km: 3.4 }],
  표선해수욕장: [{ id: "folk", km: 0.7 }],
  용머리해안: [{ id: "aero", km: 8.3 }, { id: "teddy", km: 9.3 }],
  중문색달해수욕장: [{ id: "teddy", km: 0.7 }, { id: "yeomiji", km: 0.9 }],
  "대포 주상절리대": [{ id: "teddy", km: 1.8 }, { id: "yeomiji", km: 1.9 }],
  외돌개: [{ id: "cheonjiyeon", km: 1.2 }, { id: "jungseop", km: 2.0 }],
  정방폭포: [{ id: "jungseop", km: 0.6 }, { id: "cheonjiyeon", km: 1.6 }],
  쇠소깍: [{ id: "jungseop", km: 5.5 }, { id: "hueree", km: 6.3 }],
  한담해안산책로: [{ id: "park981", km: 9.4 }, { id: "hallim", km: 10.2 }],
  곽지해수욕장: [{ id: "park981", km: 8.8 }, { id: "hallim", km: 9.2 }],
  협재해수욕장: [{ id: "hallim", km: 0.5 }, { id: "modernArt", km: 6.6 }],
  수월봉: [{ id: "modernArt", km: 10.7 }, { id: "aero", km: 12.2 }],
  모슬포항: [{ id: "aero", km: 10.5 }],
  "송악산 둘레길": [{ id: "aero", km: 11.6 }],
  마라도: [{ id: "aero", km: 20.8 }],
};

export const KID_KIND_TEXT: Record<KidPlace["kind"], Localized> = {
  museum: { ko: "박물관 · 전시", en: "Museum", ja: "博物館・展示", zh: "博物館・展覽" },
  play: { ko: "체험 · 자연", en: "Activity & nature", ja: "体験・自然", zh: "體驗・自然" },
};

/** "직선 약 3.1km" 같은 거리 글자 */
export function distanceLabel(km: number, lang: Lang): string {
  const n = km.toFixed(1);
  if (lang === "ko") return `직선 약 ${n}km`;
  if (lang === "en") return `about ${n} km (straight line)`;
  if (lang === "ja") return `直線で約${n}km`;
  return `直線約 ${n} 公里`;
}
