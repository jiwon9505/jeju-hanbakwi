// 바당이의 허니팁 자료(웹 explorer-data.ts 의 SEA_FOODS · KID_FOOD_PLACES · KID_BENEFIT_PLACES).
// content.json 의 'food' 칸에서 읽습니다. 식당은 웹에서 근거를 확인한 곳만 들어 있어요.
import 'lang.dart';

/// 메뉴 하나(전복죽 · 옥돔구이 …). pic 은 그림 이름(`art/food_{pic}.svg`)
class SeaFood {
  const SeaFood({required this.name, required this.pic, required this.kind, required this.seven, required this.note});
  final String name; // 한국어 이름(가게에서 쓰는 말)
  final String pic;
  final String kind; // porridge · grill · soup · noodle · raw
  final bool seven; // 제주 7대 향토음식
  final Localized note;
}

/// 식당 한 곳. 메뉴 칸에서는 dish 가, 혜택 칸에서는 group · benefit 이 있어요.
class FoodPlace {
  const FoodPlace({required this.name, required this.query, required this.area, this.dish, this.group, this.benefit, this.note, this.since});
  final String name;
  final String query; // 지도 검색어
  final Localized area;
  final String? dish;
  final String? group; // restaurant · buffet
  final Localized? benefit;
  final Localized? note; // 근거 한 줄(평점 · 후기 · 확인 못 한 것)
  final int? since; // 노포면 문을 연 해(0 이면 해를 모름)

  factory FoodPlace.fromJson(Map<String, dynamic> j) => FoodPlace(
        name: j['name'] as String,
        query: j['query'] as String,
        area: Localized.fromJson(j['area']),
        dish: j['dish'] as String?,
        group: j['group'] as String?,
        benefit: j['benefit'] == null ? null : Localized.fromJson(j['benefit']),
        note: j['note'] == null ? null : Localized.fromJson(j['note']),
        since: (j['since'] as num?)?.toInt(),
      );
}

class FoodTip {
  const FoodTip({
    this.kinds = const [],
    this.kindIcon = const {},
    this.kindName = const {},
    this.names = const {},
    this.foods = const [],
    this.places = const [],
    this.benefitGroups = const [],
    this.benefits = const [],
  });

  final List<String> kinds;
  final Map<String, String> kindIcon;
  final Map<String, Localized> kindName;

  /// 음식 이름 번역(한국어 이름 → 다른 언어). 한국어 화면에선 쓰지 않아요.
  final Map<String, Localized> names;
  final List<SeaFood> foods;
  final List<FoodPlace> places;
  final List<String> benefitGroups;
  final List<FoodPlace> benefits;

  bool get isEmpty => kinds.isEmpty;

  /// content.json 에 'food' 칸이 없으면(옛 파일) 빈 허니팁 — 화면은 그 칸만 그리지 않아요.
  factory FoodTip.fromJson(Object? json) {
    if (json is! Map) return const FoodTip();
    final kindText = (json['kindText'] as Map?) ?? const {};
    List<Map<String, dynamic>> list(String key) => ((json[key] as List?) ?? const []).cast<Map<String, dynamic>>();
    return FoodTip(
      kinds: List<String>.from((json['kinds'] as List?) ?? const []),
      kindIcon: {for (final e in kindText.entries) e.key as String: (e.value as Map)['icon'] as String},
      kindName: {for (final e in kindText.entries) e.key as String: Localized.fromJson((e.value as Map)['name'])},
      names: {for (final e in ((json['names'] as Map?) ?? const {}).entries) e.key as String: Localized.fromJson(e.value)},
      foods: [
        for (final f in list('foods'))
          SeaFood(
            name: f['name'] as String,
            pic: f['pic'] as String,
            kind: f['kind'] as String,
            seven: f['seven'] == true,
            note: Localized.fromJson(f['note']),
          ),
      ],
      places: [for (final p in list('places')) FoodPlace.fromJson(p)],
      benefitGroups: List<String>.from((json['benefitGroups'] as List?) ?? const []),
      benefits: [for (final p in list('benefits')) FoodPlace.fromJson(p)],
    );
  }
}
