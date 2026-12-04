// 바당이의 허니팁 계산(웹 lib/kid-food.ts 와 같은 규칙). 화면 없이 테스트하려고 따로 뺐어요.
import '../models/kid_food.dart';
import '../models/lang.dart';

/// 구글 지도 검색 바로가기. 가게 고유번호 대신 검색어를 써서 주소가 바뀌어도 링크가 죽지 않아요.
/// 외국인도 아는 구글 지도를 기본으로 하고, 화면에 '네이버 지도가 더 정확해요' 안내를 함께 적어요.
Uri googleMapUrl(String query) => Uri.parse('https://www.google.com/maps/search/?api=1&query=${Uri.encodeComponent(query)}');

/// 고른 갈래(죽 · 구이 · 국·탕 · 면 · 회·초밥)의 음식만, 원래 순서대로
List<SeaFood> foodsOfKind(String kind, List<SeaFood> foods) => [for (final f in foods) if (f.kind == kind) f];

/// 고른 메뉴를 파는 식당만
List<FoodPlace> placesFor(String dish, List<FoodPlace> places) => [for (final p in places) if (p.dish == dish) p];

/// 혜택 칸의 한 묶음(식당 · 호텔 뷔페)
List<FoodPlace> benefitsIn(String group, List<FoodPlace> places) => [for (final p in places) if (p.group == group) p];

/// 떠 있는 '허니-팁!' 단추를 보일지: 약속 · 안내 탭에서 허니팁 칸이 화면에 보이는 동안만 숨겨요.
/// (다른 탭에서도 그 칸은 뒤에 그려져 있어서, 탭을 함께 봐야 해요)
bool showHoneyFab({required int tab, required int mannersTab, required bool tipOnScreen}) => !(tab == mannersTab && tipOnScreen);

/// 허니팁 칸이 화면에 보이는 것으로 칠지: 칸의 위 · 아래 끝(화면 기준)이 위아래 여백 [margin] 안으로 들어오면 보임
bool tipOnScreen({required double top, required double bottom, required double screenHeight, double margin = 80}) =>
    top < screenHeight - margin && bottom > margin;

/// 노포 표시: 문을 연 해가 있으면 "노포 · 1954년부터", 없으면(0) "노포"만
String oldShopLabel(int since, Lang lang) {
  const old = {Lang.ko: '노포', Lang.en: 'Old local favorite', Lang.ja: '老舗', Lang.zh: '老店'};
  if (since <= 0) return old[lang]!;
  final year = switch (lang) {
    Lang.ko => '$since년부터',
    Lang.en => 'since $since',
    Lang.ja => '$since年から',
    Lang.zh => '$since年創立',
  };
  return '${old[lang]} · $year';
}
