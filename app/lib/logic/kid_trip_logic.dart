// 바당이 플래너의 계산(웹 lib/kid-trip.ts) — 화면 없이 테스트합니다.
import '../models/explorer_content.dart';
import '../models/kid_trip.dart';
import '../models/lang.dart';

final _isoDate = RegExp(r'^\d{4}-\d{2}-\d{2}$');

/// 고른 값으로 요청 만들기. 글은 앞뒤 빈칸을 지우고 300자까지, 일수는 1~3, 날짜는 YYYY-MM-DD 일 때만
KidTripRequest buildTripRequest({required String message, required int days, String? companions, String date = '', bool rainy = false}) {
  final text = message.trim();
  return KidTripRequest(
    message: text.length > messageMax ? text.substring(0, messageMax) : text,
    days: days.clamp(1, 3),
    companions: companions,
    startDate: _isoDate.hasMatch(date) ? date : null,
    rainy: rainy,
  );
}

// 바다 신호(빨강 · 정보 없음)가 먼저 눈에 띄게 앞에 둬요(웹과 같은 순서)
const _tripNotes = ['sea_red', 'sea_unknown', 'rest', 'easy_walk', 'boat', 'cold_sea', 'missing', 'no_indoor'];
const _answerNotes = ['ask_official', 'safety_first', 'look_only'];

/// 화면이 아는 일정 알림만(서버가 새 코드를 보내도 화면이 죽지 않게)
List<String> knownNotes(List<String> notes) => _tripNotes.where(notes.contains).toList();

/// 글 질문에 대한 바당이의 답(참고자료 R1 챗봇 3줄) — 일정보다 먼저 보여 줘요
List<String> answerNotes(List<String> notes) => _answerNotes.where(notes.contains).toList();

/// '{n}일째' 처럼 {n} 자리에 숫자 넣기(웹 withN)
String withN(String template, int n) => template.replaceAll('{n}', '$n');

/// 구글 지도 찾기 주소(웹 googleMapUrl) — 외국인도 쓰게
String googleMapUrl(String query) => 'https://www.google.com/maps/search/?api=1&query=${Uri.encodeComponent(query)}';

/// 이동 어림 글: '약 {n}분 (어림)' 틀에 분을 넣어요. 값이 없으면 null(웹 travelText)
String? travelText(KidTripTravel? travel, String template) =>
    travel == null || travel.minutes <= 0 ? null : withN(template, travel.minutes);

/// 길찾기는 지도 앱에서 — 구글 지도 자동차 길찾기(웹 directionsUrl). 이름으로 찾아 번호가 바뀌어도 살아 있어요
String directionsUrl(String fromName, String toName) {
  String q(String s) => Uri.encodeComponent('제주 $s');
  return 'https://www.google.com/maps/dir/?api=1&origin=${q(fromName)}&destination=${q(toName)}&travelmode=driving';
}

/// 점심 식당의 메뉴 · 동네를 고른 언어로(앱 허니팁 목록에서 찾아요). 모르면 서버가 준 한국어 그대로(웹 lunchText)
({String dish, String area}) lunchText(ExplorerContent c, KidTripLunch place, Lang lang) {
  if (lang == Lang.ko) return (dish: place.dish, area: place.area);
  final known = c.food.places.where((f) => f.name == place.name).firstOrNull;
  final dish = c.food.names[place.dish]?.of(lang);
  return (dish: (dish == null || dish.isEmpty) ? place.dish : dish, area: known?.area.of(lang) ?? place.area);
}

/// 서버가 준 한국어 명소 이름을 고른 언어로(앱 문구의 해안 명소에서 찾아요). 모르는 이름이면 그대로
String spotName(ExplorerContent c, String nameKo, String region, Lang lang) {
  for (final r in Region.values.where((x) => x.name == region)) {
    for (final s in c.spots[r] ?? const <CoastPlace>[]) {
      if (s.name.ko == nameKo) return s.name.of(lang);
    }
  }
  return nameKo;
}

const _weekdays = {
  Lang.ko: ['월', '화', '수', '목', '금', '토', '일'],
  Lang.en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  Lang.ja: ['月', '火', '水', '木', '金', '土', '日'],
  Lang.zh: ['週一', '週二', '週三', '週四', '週五', '週六', '週日'],
};
const _months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/// '2027-07-20' → '7월 20일 (화)' 처럼. 시간대 때문에 하루 밀리지 않게 UTC 로 읽어요(웹 tripDate)
String? tripDate(String? iso, Lang lang) {
  if (iso == null || !_isoDate.hasMatch(iso)) return null;
  final d = DateTime.tryParse('${iso}T00:00:00Z');
  if (d == null) return null;
  final w = _weekdays[lang]![d.weekday - 1];
  return switch (lang) {
    Lang.ko => '${d.month}월 ${d.day}일 ($w)',
    Lang.en => '$w, ${_months[d.month - 1]} ${d.day}',
    Lang.ja => '${d.month}月${d.day}日($w)',
    Lang.zh => '${d.month}月${d.day}日 $w',
  };
}
