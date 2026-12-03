// 바당이 플래너 — 서버(POST /kid-trip/plan)와 주고받는 모양(웹 lib/kid-trip.ts 와 같음, docs/api.md).
// 서버가 새 값을 보내거나 예전 답에 칸이 빠져 있어도 화면이 죽지 않게 기본값으로 읽어요.

/// 함께 가는 아이의 나이대: 아기(0~3) · 유치원생(4~6) · 초등학생(7~12) · 중고등학생(13~18)
const tripCompanions = ['baby', 'preschool', 'elementary', 'teen'];
const tripDays = [1, 2, 3];
const messageMax = 300;

class KidTripRequest {
  const KidTripRequest({required this.message, required this.days, this.companions, this.startDate});
  final String message;
  final int days;
  final String? companions;
  final String? startDate; // YYYY-MM-DD

  Map<String, dynamic> toJson() => {'message': message, 'days': days, 'companions': companions, 'start_date': startDate};
}

class KidTripItem {
  const KidTripItem({required this.slot, required this.spotId, required this.name, required this.kind, required this.region, required this.kidTip});
  final String slot; // morning · afternoon
  final String spotId;
  final String name; // 한국어 명소 이름
  final String kind;
  final String region;
  final String kidTip;

  factory KidTripItem.fromJson(Map<String, dynamic> j) => KidTripItem(
        slot: j['slot'] as String? ?? 'morning',
        spotId: '${j['spot_id']}',
        name: j['name'] as String? ?? '',
        kind: j['kind'] as String? ?? '',
        region: j['region'] as String? ?? 'north',
        kidTip: j['kid_tip'] as String? ?? '',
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
  const KidTripDay({required this.day, this.date, required this.region, required this.items, this.nearby = const []});
  final int day;
  final String? date;
  final String region;
  final List<KidTripItem> items;
  final List<KidTripNearby> nearby; // 예전 서버 답에는 없어요 → 빈 목록

  factory KidTripDay.fromJson(Map<String, dynamic> j) => KidTripDay(
        day: (j['day'] as num?)?.toInt() ?? 1,
        date: j['date'] as String?,
        region: j['region'] as String? ?? 'north',
        items: [for (final i in ((j['items'] as List?) ?? const []).cast<Map<String, dynamic>>()) KidTripItem.fromJson(i)],
        nearby: [for (final n in ((j['nearby'] as List?) ?? const []).cast<Map<String, dynamic>>()) KidTripNearby.fromJson(n)],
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
