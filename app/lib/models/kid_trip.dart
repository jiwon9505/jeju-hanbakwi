// 바당이 플래너 — 서버(POST /kid-trip/plan)와 주고받는 모양(웹 lib/kid-trip.ts 와 같음, docs/api.md).
// 서버가 새 값을 보내거나 예전 답에 칸이 빠져 있어도 화면이 죽지 않게 기본값으로 읽어요.

/// 서버로 보내는 아이 나이대: 유치원생(4~6) · 초등학생(7~12) · 중고등학생(13~18).
/// 화면의 칩은 고른 나이대와 같은 것을 써요(logic/mission_logic.dart 의 plannerAges → ageToCompanion)
const tripCompanions = ['preschool', 'elementary', 'teen'];
const tripDays = [1, 2, 3];
const messageMax = 300;

class KidTripRequest {
  const KidTripRequest({required this.message, required this.days, this.companions, this.startDate, this.rainy = false});
  final String message;
  final int days;
  final String? companions;
  final String? startDate; // YYYY-MM-DD
  final bool rainy; // 비 오는 날 코스도 함께 받기

  Map<String, dynamic> toJson() => {'message': message, 'days': days, 'companions': companions, 'start_date': startDate, 'rainy': rainy};
}

/// 앞 곳에서 이 곳까지 이동 어림(곧은 거리 × 1.4, 시속 35km). 늘 어림이라 화면에 '(어림)'을 붙여요
class KidTripTravel {
  const KidTripTravel({required this.km, required this.roadKm, required this.minutes});
  final num km;
  final num roadKm;
  final int minutes;

  /// 값이 없거나 이상하면 null(지어내지 않음)
  static KidTripTravel? fromJson(Object? j) {
    if (j is! Map) return null;
    final minutes = j['minutes'];
    if (minutes is! num || minutes <= 0) return null;
    return KidTripTravel(km: (j['km'] as num?) ?? 0, roadKm: (j['road_km'] as num?) ?? 0, minutes: minutes.round());
  }
}

/// 점심 — 허니팁 식당(서버 사본). match: town 같은 동네 · region 같은 권역(식당 좌표가 없어 거리는 몰라요)
class KidTripLunch {
  const KidTripLunch({required this.name, required this.dish, required this.query, required this.area, required this.match});
  final String name;
  final String dish;
  final String query;
  final String area;
  final String match;

  factory KidTripLunch.fromJson(Map<String, dynamic> j) => KidTripLunch(
        name: j['name'] as String? ?? '',
        dish: j['dish'] as String? ?? '',
        query: j['query'] as String? ?? '',
        area: j['area'] as String? ?? '',
        match: j['match'] as String? ?? 'region',
      );
}

/// 비 오는 날 대신 갈 실내 관광지(DB indoor=true)
class KidTripIndoor {
  const KidTripIndoor({required this.spotId, required this.title, required this.category, required this.km, this.travel});
  final String spotId;
  final String title;
  final String category;
  final num km;
  final KidTripTravel? travel; // 그날 가장 가까운 명소에서의 어림

  factory KidTripIndoor.fromJson(Map<String, dynamic> j) => KidTripIndoor(
        spotId: '${j['spot_id']}',
        title: j['title'] as String? ?? '',
        category: j['category'] as String? ?? '',
        km: (j['km'] as num?) ?? 0,
        travel: KidTripTravel.fromJson(j),
      );
}

class KidTripItem {
  const KidTripItem({required this.slot, required this.spotId, required this.name, required this.kind, required this.region, required this.kidTip, this.travel});
  final String slot; // morning · afternoon
  final String spotId;
  final String name; // 한국어 명소 이름
  final String kind;
  final String region;
  final String kidTip;
  final KidTripTravel? travel; // 그날 첫 곳 · 예전 서버 · 좌표 없음이면 null

  factory KidTripItem.fromJson(Map<String, dynamic> j) => KidTripItem(
        slot: j['slot'] as String? ?? 'morning',
        spotId: '${j['spot_id']}',
        name: j['name'] as String? ?? '',
        kind: j['kind'] as String? ?? '',
        region: j['region'] as String? ?? 'north',
        kidTip: j['kid_tip'] as String? ?? '',
        travel: KidTripTravel.fromJson(j['travel']),
      );
}

/// 그날 해안 명소 가까이(12km 안) 어린이와 들르기 좋은 곳 — 서버가 DB 관광지에서 골라 줘요(최대 2곳)
class KidTripNearby {
  const KidTripNearby({required this.spotId, required this.title, required this.category, required this.indoor, required this.km});
  final String spotId;
  final String title;
  final String category;
  final bool indoor;
  final num km;

  factory KidTripNearby.fromJson(Map<String, dynamic> j) => KidTripNearby(
        spotId: '${j['spot_id']}',
        title: j['title'] as String? ?? '',
        category: j['category'] as String? ?? '',
        indoor: j['indoor'] == true,
        km: (j['km'] as num?) ?? 0,
      );
}

class KidTripDay {
  const KidTripDay({
    required this.day,
    this.date,
    required this.region,
    required this.items,
    this.nearby = const [],
    this.lunch = const [],
    this.seaLevel,
    this.rainyCourse,
  });
  final int day;
  final String? date;
  final String region;
  final List<KidTripItem> items;
  final List<KidTripNearby> nearby; // 예전 서버 답에는 없어요 → 빈 목록
  final List<KidTripLunch> lunch;
  final String? seaLevel; // 오늘인 날만 green · yellow · red · unknown
  final List<KidTripIndoor>? rainyCourse; // 비 · 빨강일 때만(빈 목록 = 가까운 실내 없음), 맑은 날 null

  factory KidTripDay.fromJson(Map<String, dynamic> j) => KidTripDay(
        day: (j['day'] as num?)?.toInt() ?? 1,
        date: j['date'] as String?,
        region: j['region'] as String? ?? 'north',
        items: [for (final i in ((j['items'] as List?) ?? const []).cast<Map<String, dynamic>>()) KidTripItem.fromJson(i)],
        nearby: [for (final n in ((j['nearby'] as List?) ?? const []).cast<Map<String, dynamic>>()) KidTripNearby.fromJson(n)],
        lunch: [for (final f in ((j['lunch'] as List?) ?? const []).cast<Map<String, dynamic>>()) KidTripLunch.fromJson(f)],
        seaLevel: j['sea_level'] as String?,
        rainyCourse: j['rainy_course'] is List
            ? [for (final r in (j['rainy_course'] as List).cast<Map<String, dynamic>>()) KidTripIndoor.fromJson(r)]
            : null,
      );
}

class KidTripPlan {
  const KidTripPlan({required this.days, this.notes = const [], this.mentioned = const []});
  final List<KidTripDay> days;
  final List<String> notes;
  final List<String> mentioned;

  factory KidTripPlan.fromJson(Map<String, dynamic> j) => KidTripPlan(
        days: [for (final d in ((j['days'] as List?) ?? const []).cast<Map<String, dynamic>>()) KidTripDay.fromJson(d)],
        notes: ((j['notes'] as List?) ?? const []).map((e) => '$e').toList(),
        mentioned: ((j['mentioned'] as List?) ?? const []).map((e) => '$e').toList(),
      );
}
