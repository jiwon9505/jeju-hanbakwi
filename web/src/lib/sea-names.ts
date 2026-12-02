// 바닷속 친구 이름(물고기 · 수산물 · 해조류 · 바닥 생물)을 영어 · 일본어 · 중국어(번체)로 바꾸는 표. (번역 검수 전)
//
// 왜 여기에 두나: 서버(/sea-life, /closed-seasons)는 조사 원본 그대로 한국어 이름만 줍니다.
// 이름의 수가 정해져 있어서(조사 요약은 미리 만든 표) 웹 문구처럼 표 하나로 옮기고, 앱은 export 도구로 같은 표를 받습니다.
// 널리 쓰는 이름이 없는 작은 생물은 한국어 이름의 뜻(색 · 모양)을 옮겼어요. 표에 없는 이름은 한국어 그대로 보여요.
// 새 이름이 생기면 sea-names.test.ts 의 목록과 함께 한 줄 더하세요.
import type { Lang } from "./explorer-types";

/** 한국어 이름 → [영어, 일본어, 중국어] */
export const SEA_NAMES: Record<string, [en: string, ja: string, zh: string]> = {
  // ---- 물고기 (수협 위판 · 금어기) ----
  가오리: ["Stingray", "エイ", "魟魚"],
  갈치: ["Hairtail", "タチウオ", "白帶魚"],
  감성돔: ["Black sea bream", "クロダイ", "黑鯛"],
  고등어: ["Mackerel", "サバ", "鯖魚"],
  까치복: ["Striped puffer", "シマフグ", "條紋河魨"],
  꼬치고기: ["Barracuda", "カマス", "金梭魚"],
  농어: ["Sea bass", "スズキ", "鱸魚"],
  다금바리: ["Saw-edged perch", "アラ", "東洋鱸"],
  달고기: ["John dory", "マトウダイ", "海魴"],
  도다리: ["Flounder", "カレイ", "鰈魚"],
  망치고등어: ["Blue mackerel", "ゴマサバ", "花腹鯖"],
  먹장어: ["Hagfish", "ヌタウナギ", "盲鰻"],
  멸치: ["Anchovy", "カタクチイワシ", "鯷魚"],
  민어: ["Brown croaker", "ホンニベ", "鮸魚"],
  방어: ["Yellowtail", "ブリ", "青甘鰺"],
  백조기: ["White croaker", "シログチ", "白姑魚"],
  벤자리: ["Chicken grunt", "イサキ", "雞魚"],
  벵에돔: ["Largescale blackfish", "メジナ", "黑毛"],
  병어: ["Silver pomfret", "マナガツオ", "白鯧"],
  보구치: ["Silver croaker", "シログチ", "白姑魚"],
  보리멸: ["Sand whiting", "シロギス", "沙鮻"],
  부세: ["Large yellow croaker", "フウセイ", "大黃魚"],
  부시리: ["Yellowtail amberjack", "ヒラマサ", "黃尾鰤"],
  불볼락: ["Goldeye rockfish", "ウスメバル", "湯氏平鮋"],
  붉은메기: ["Red tilefish (kind)", "アマダイのなかま", "方頭魚類"],
  붕장어: ["Conger eel", "マアナゴ", "星康吉鰻"],
  삼치: ["Spanish mackerel", "サワラ", "土魠魚"],
  샛돔: ["Butterfish", "イボダイ", "刺鯧"],
  서대: ["Tongue sole", "シタビラメ", "舌鰨"],
  수조기: ["Yellow drum", "コイチ", "黃姑魚"],
  옥돔: ["Red tilefish", "アカアマダイ", "紅方頭魚"],
  옥두어: ["White tilefish", "シロアマダイ", "白方頭魚"],
  은대구: ["Sablefish", "ギンダラ", "銀鱈"],
  은밀복: ["Silver puffer", "シロサバフグ", "銀河魨"],
  자리돔: ["Damselfish", "スズメダイ", "雀鯛"],
  자바리: ["Kelp grouper", "クエ", "雲紋石斑魚"],
  전갱이: ["Horse mackerel", "マアジ", "竹莢魚"],
  조피볼락: ["Korean rockfish", "クロソイ", "許氏平鮋"],
  참돔: ["Red sea bream", "マダイ", "真鯛"],
  참복: ["Tiger puffer", "トラフグ", "虎河魨"],
  참조기: ["Yellow croaker", "キグチ", "小黃魚"],
  촉수: ["Goatfish", "ヒメジ", "鬚鯛"],
  황돔: ["Yellowback sea bream", "キダイ", "黃鯛"],
  흑돔: ["Sheepshead wrasse", "コブダイ", "隆頭魚"],

  // ---- 잡거나 따는 바닥 생물 (금어기 · 대표 생물) ----
  소라: ["Turban shell", "サザエ", "蠑螺"],
  구쟁기: ["gujaengi", "グジェンギ", "gujaengi"], // 소라의 제주어 — 소리 나는 대로
  전복: ["Abalone", "アワビ", "鮑魚"],
  오분자기: ["Small abalone", "トコブシ", "九孔"],
  마대오분자기: ["Small abalone (kind)", "トコブシのなかま", "九孔類"],
  해삼: ["Sea cucumber", "ナマコ", "海參"],
  참문어: ["Octopus", "マダコ", "真蛸"],
  말똥성게: ["Green sea urchin", "バフンウニ", "馬糞海膽"],
  보라성게: ["Purple sea urchin", "ムラサキウニ", "紫海膽"],
  검은테군소: ["Black-rimmed sea hare", "ふちの黒いアメフラシ", "黑邊海兔"],
  홍합류: ["Mussels", "イガイのなかま", "貽貝類"],
  격판담치: ["Box mussel", "ヒバリガイ", "隔貽貝"],
  벌집굴: ["Honeycomb oyster", "ハチの巣のようなカキ", "蜂巢牡蠣"],
  토굴: ["Oyster", "カキ", "牡蠣"],

  // ---- 바다풀 (해조류) ----
  미역: ["Sea mustard (wakame)", "ワカメ", "裙帶菜"],
  넓미역: ["Broad wakame", "アオワカメ", "寬葉裙帶菜"],
  감태: ["Kelp", "カジメ", "鵝掌菜"],
  톳: ["Hijiki", "ヒジキ", "羊栖菜"],
  우뭇가사리: ["Agar seaweed", "テングサ", "石花菜"],
  잎꼬시래기: ["Leafy ogonori", "オゴノリのなかま", "江蘺"],
  괭생이모자반: ["Sargassum (akamoku)", "アカモク", "銅藻"],
  꽈배기모자반: ["Twisted sargassum", "ねじれたホンダワラ", "扭轉馬尾藻"],
  알쏭이모자반: ["Sargassum (kind)", "ホンダワラのなかま", "馬尾藻類"],
  외톨개모자반: ["Lone sargassum", "ひとりぼっちのホンダワラ", "孤生馬尾藻"],
  큰열매모자반: ["Big-fruit sargassum", "実の大きいホンダワラ", "大果馬尾藻"],
  큰잎모자반: ["Big-leaf sargassum", "葉の大きいホンダワラ", "大葉馬尾藻"],
  톱니모자반: ["Sawtooth sargassum", "ギザギザのホンダワラ", "鋸齒馬尾藻"],
  구슬청각: ["Bead codium", "玉のようなミル", "珠刺松藻"],
  누운청각: ["Creeping codium", "はうミル", "匍匐刺松藻"],
  말청각: ["Big codium", "大きなミル", "大刺松藻"],
  몽우리청각: ["Knobby codium", "つぼみのようなミル", "花苞刺松藻"],
  방석청각: ["Cushion codium", "ざぶとんのようなミル", "墊狀刺松藻"],
  초록갈파래: ["Green sea lettuce", "アオサ", "石蓴"],
  나비초록갈파래: ["Butterfly sea lettuce", "チョウの形のアオサ", "蝶形石蓴"],
  부챗말: ["Fan seaweed", "ウミウチワ", "團扇藻"],
  불레기말: ["Sac seaweed", "フクロノリ", "囊藻"],
  반질불레기말: ["Shiny sac seaweed", "つやつやのフクロノリ", "亮囊藻"],
  참산호말: ["Coralline seaweed", "サンゴモ", "珊瑚藻"],
  참화살깃산호말: ["Arrow-feather coralline seaweed", "矢羽根のようなサンゴモ", "箭羽珊瑚藻"],
  둘레혹산호말: ["Bumpy coralline seaweed", "こぶのあるサンゴモ", "瘤珊瑚藻"],
  방황혹산호말: ["Drifting bumpy coralline seaweed", "ころがるこぶサンゴモ", "游走瘤珊瑚藻"],
  유절산호조류: ["Jointed coralline algae", "有節サンゴモ", "有節珊瑚藻"],
  무절산호조류: ["Crusty coralline algae", "無節サンゴモ", "無節珊瑚藻"],
  갈래잎: ["Forked red seaweed", "枝分かれした紅藻", "分叉紅藻"],
  갈색대마디말: ["Brown jointed seaweed", "茶色の節のある海藻", "褐色節藻"],
  대마디붙이: ["Jointed seaweed", "節のある海藻", "節藻"],
  개그물바탕말: ["Net-pattern brown seaweed", "あみ目もようの褐藻", "網紋褐藻"],
  주름뼈대그물말: ["Wrinkled net seaweed", "しわのある網の海藻", "皺紋網藻"],
  긴잎새발: ["Long-leaf bird-foot seaweed", "葉の長い鳥の足の海藻", "長葉鳥足藻"],
  새발: ["Bird-foot seaweed", "鳥の足の形の海藻", "鳥足藻"],
  넓은게발: ["Wide crab-claw seaweed", "幅の広いカニの足の海藻", "寬蟹足藻"],
  눈썹마디게발: ["Eyebrow crab-claw seaweed", "まゆ毛のようなカニの足の海藻", "眉形蟹足藻"],
  깃꼴서실: ["Feather red seaweed", "羽の形の紅藻", "羽狀紅藻"],
  명주비단망사: ["Silky red seaweed", "絹のような紅藻", "絲綢紅藻"],
  붉은뼈까막살: ["Red-bone seaweed", "赤い骨のような海藻", "紅骨藻"],
  여린가위손말: ["Soft scissor-hand seaweed", "やわらかいハサミの手の海藻", "嫩剪手藻"],
  여린두가닥바닷말: ["Soft two-strand seaweed", "やわらかい二またの海藻", "嫩雙叉藻"],
  왜잎송진내: ["Pine-scent seaweed", "松やにの香りの海藻", "松脂香藻"],
  자루바다표고: ["Stalked sea-mushroom seaweed", "柄のあるキノコのような海藻", "有柄海菇藻"],
  참곱슬이: ["Curly red seaweed", "くるくるの紅藻", "捲曲紅藻"],
  혹돌잎: ["Bumpy stone-leaf seaweed", "こぶのある石の葉の海藻", "瘤石葉藻"],
  낭과쩍: ["Seaweed (kind)", "海藻のなかま", "海藻類"], // 널리 쓰는 이름 · 뜻을 확인하지 못해 무리 이름으로

  // ---- 바닥에 사는 친구들 (조개 · 고둥 · 게 · 불가사리 · 산호 · 해면 …) ----
  두드럭고둥: ["Rock shell", "イボニシ", "疣荔枝螺"],
  바퀴고둥: ["Top shell", "ニシキウズのなかま", "鐘螺"],
  바퀴밤고둥: ["Chestnut top shell", "クボガイのなかま", "栗鐘螺"],
  얼룩덜룩갈줄고둥: ["Spotted striped snail", "まだらの巻き貝", "斑紋螺"],
  큰뱀고둥: ["Big worm snail", "オオヘビガイ", "大蛇螺"],
  탑뿔고둥: ["Tower horn snail", "とがった巻き貝", "塔角螺"],
  제주개오지: ["Jeju cowrie", "チェジュのタカラガイ", "濟州寶螺"],
  줄군부: ["Striped chiton", "しまもようのヒザラガイ", "條紋石鱉"],
  꼬마부채게: ["Little fan crab", "小さなオウギガニ", "小扇蟹"],
  꽃부채게: ["Flower fan crab", "花もようのオウギガニ", "花扇蟹"],
  볼록별불가사리: ["Puffy sea star", "ふっくらしたヒトデ", "凸海星"],
  뱀거미불가사리: ["Snake brittle star", "ヘビのようなクモヒトデ", "蛇形蛇尾"],
  빨간등거미불가사리: ["Red-back brittle star", "背中の赤いクモヒトデ", "紅背蛇尾"],
  왜곱슬거미불가사리: ["Curly brittle star", "くるくるのクモヒトデ", "捲曲蛇尾"],
  상어껍질별벌레: ["Sharkskin peanut worm", "サメはだのホシムシ", "鯊皮星蟲"],
  노란솜털갯지렁이: ["Yellow fuzzy sea worm", "黄色いふわふわのゴカイ", "黃絨毛沙蠶"],
  리테르개멍게: ["Sea squirt", "ホヤ", "海鞘"],
  분홍멍게: ["Pink sea squirt", "ピンクのホヤ", "粉紅海鞘"],
  띠녹색열말미잘: ["Green-band sea anemone", "緑のおびのイソギンチャク", "綠帶海葵"],
  가시수지맨드라미: ["Spiny soft coral", "トゲトゲのソフトコーラル", "刺軟珊瑚"],
  검붉은수지맨드라미: ["Dark red soft coral", "赤黒いソフトコーラル", "暗紅軟珊瑚"],
  자색수지맨드라미: ["Purple soft coral", "むらさきのソフトコーラル", "紫軟珊瑚"],
  분홍바다맨드라미: ["Pink soft coral", "ピンクのソフトコーラル", "粉紅軟珊瑚"],
  거품돌산호: ["Bubble stony coral", "アワサンゴ", "泡石珊瑚"],
  빛단풍돌산호: ["Maple-leaf stony coral", "カエデの葉のような石サンゴ", "楓葉石珊瑚"],
  부채뿔산호: ["Sea fan coral", "うちわの形のヤギ", "扇柳珊瑚"],
  양색바늘산호: ["Two-color needle coral", "二色のハリサンゴ", "雙色針珊瑚"],
  혹가시산호: ["Bumpy spiny coral", "こぶのあるトゲサンゴ", "瘤刺珊瑚"],
  검정깃히드라: ["Black feather hydroid", "黒いハネガヤ", "黑羽螅"],
  흰깃히드라: ["White feather hydroid", "白いハネガヤ", "白羽螅"],
  주발깃히드라: ["Bowl feather hydroid", "おわん形のハネガヤ", "碗形羽螅"],
  난로이끼벌레: ["Moss animal", "コケムシ", "苔蘚蟲"],
  넓적부리이끼벌레: ["Flat-beak moss animal", "くちばしの平たいコケムシ", "扁喙苔蘚蟲"],
  미끈이이끼벌레: ["Smooth moss animal", "つるつるのコケムシ", "光滑苔蘚蟲"],
  검정해변해면: ["Black sea sponge", "黒い海綿", "黑海綿"],
  주황해변해면: ["Orange sea sponge", "オレンジ色の海綿", "橙色海綿"],
  황록해변해면: ["Yellow-green sea sponge", "黄緑色の海綿", "黃綠海綿"],
  보라예쁜이해면: ["Pretty purple sponge", "むらさきのきれいな海綿", "紫色海綿"],
  길쭉예쁜이해면: ["Long pretty sponge", "細長いきれいな海綿", "細長海綿"],
  무늬무륵: ["Patterned sea creature", "もようのある生きもの", "花紋生物"],

  // ---- 곳 이름 (금어기 예외 지역) ----
  추자도: ["Chuja Island", "チュジャ島", "楸子島"],
};

const INDEX = { en: 0, ja: 1, zh: 2 } as const;

/** 바닷속 친구 이름 하나를 그 언어로. 한국어이거나 표에 없으면 받은 이름 그대로. */
export function seaName(name: string, lang: Lang): string {
  if (lang === "ko") return name;
  return SEA_NAMES[name]?.[INDEX[lang]] ?? name;
}

/** 금어기 퀴즈의 이름. 한국어는 '구쟁기(소라)', 다른 언어는 'Turban shell (gujaengi)' 처럼 뜻을 먼저. */
export function closedSeasonName(name: string, localName: string | null, lang: Lang): string {
  if (!localName) return seaName(name, lang);
  return lang === "ko" ? `${localName}(${name})` : `${seaName(name, lang)} (${seaName(localName, lang)})`;
}
