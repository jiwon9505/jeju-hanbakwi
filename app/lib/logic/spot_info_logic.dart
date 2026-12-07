// 명소 정보 카드: 서버(/coast-spots)의 주소 · 추천 시간 · 탐험 포인트 · 출처 칸을 화면 모양으로 바꾸는 순수 함수와 4개 언어 글.
// 웹 lib/spot-info.ts 와 같은 글 · 같은 규칙입니다.
// 지어내지 않기: 값이 없으면 칸을 숨기고, 확인 안 된 것은 '검증 필요'와 공식 링크로 보냅니다. 추천 시간은 늘 '추천'을 붙여요.
import '../models/lang.dart';
import '../models/server_data.dart';

const Map<Lang, Map<String, String>> spotInfoText = {
  Lang.ko: {
    'address': '주소', 'stay': '추천', 'points': '탐험 포인트', 'alwaysOpen': '상시 개방 — 출입 통제는 공식 안내 확인',
    'hours': '운영시간', 'fee': '요금', 'closed': '쉬는 날', 'verify': '검증 필요', 'official': '공식 안내',
    'source': '출처', 'checked': '확인한 날', 'updated': '자료 갱신', 'ownData': '직접 정리한 소개 글', 'koOnly': '한국어 안내',
    'loading': '명소 정보를 불러오는 중이에요', 'error': '명소 정보를 불러오지 못했어요 — 공식 안내에서 확인해요',
    'h': '시간', 'm': '분', 'sep': ' ',
    'image.photo': '실제 사진', 'image.illustration': '그림', 'image.ai': 'AI 이미지',
  },
  Lang.en: {
    'address': 'Address', 'stay': 'Suggested', 'points': 'Things to find', 'alwaysOpen': 'Always open — check official notices for closures',
    'hours': 'Hours', 'fee': 'Fee', 'closed': 'Closed', 'verify': 'Needs checking', 'official': 'Official info',
    'source': 'Source', 'checked': 'Checked on', 'updated': 'Data updated', 'ownData': 'Our own summary', 'koOnly': 'Korean only',
    'loading': 'Loading spot info…', 'error': 'Could not load spot info — check the official site',
    'h': ' h', 'm': ' min', 'sep': ' ',
    'image.photo': 'Real photo', 'image.illustration': 'Drawing', 'image.ai': 'AI image',
  },
  Lang.ja: {
    'address': '住所', 'stay': 'おすすめ', 'points': '探検ポイント', 'alwaysOpen': 'いつでも開放 — 立入規制は公式案内で確認',
    'hours': '営業時間', 'fee': '料金', 'closed': '休み', 'verify': '要確認', 'official': '公式案内',
    'source': '出典', 'checked': '確認日', 'updated': 'データ更新', 'ownData': '独自にまとめた紹介文', 'koOnly': '韓国語のみ',
    'loading': '名所の情報を読み込み中です', 'error': '名所の情報を読み込めませんでした — 公式案内で確認してね',
    'h': '時間', 'm': '分', 'sep': '',
    'image.photo': '実際の写真', 'image.illustration': 'イラスト', 'image.ai': 'AI画像',
  },
  Lang.zh: {
    'address': '地址', 'stay': '建議', 'points': '探險重點', 'alwaysOpen': '全天開放 — 封閉管制請看官方公告',
    'hours': '開放時間', 'fee': '費用', 'closed': '休息日', 'verify': '待確認', 'official': '官方資訊',
    'source': '來源', 'checked': '確認日期', 'updated': '資料更新', 'ownData': '自行整理的介紹', 'koOnly': '僅有韓文',
    'loading': '景點資訊載入中', 'error': '無法載入景點資訊 — 請以官方資訊為準',
    'h': '小時', 'm': '分', 'sep': '',
    'image.photo': '實際照片', 'image.illustration': '插圖', 'image.ai': 'AI 圖片',
  },
};

String spotInfoLabel(String key, Lang lang) => spotInfoText[lang]![key] ?? spotInfoText[Lang.ko]![key] ?? key;

/// 운영시간 · 요금이 없는 늘 열린 곳
const _openKinds = {'beach', 'port'};

class SpotInfoView {
  const SpotInfoView({
    this.address,
    this.stayMinutes,
    this.points = const [],
    this.alwaysOpen = false,
    this.facts = const [],
    this.verified = false,
    this.missing = const [],
    this.officialUrl,
    this.source,
    this.checkedAt,
    this.updatedOn,
  });

  final String? address;
  final int? stayMinutes;
  final List<String> points;

  /// 해변 · 포구이고 운영시간이 비어 있음 → '상시 개방 — 출입 통제는 공식 안내 확인'
  final bool alwaysOpen;

  /// 값이 있는 운영 정보만: (key: hours · fee · closed, value)
  final List<({String key, String value})> facts;
  final bool verified;

  /// 검증 필요일 때 비어 있는 항목: address · hours · fee
  final List<String> missing;
  final String? officialUrl;
  final String? source;
  final String? checkedAt;

  /// 자료를 DB 에 넣은 날(한국 날짜 YYYY-MM-DD)
  final String? updatedOn;
}

String? _clean(String? v) {
  final t = v?.trim() ?? '';
  return t.isEmpty ? null : t;
}

/// ISO 시각 → 한국 날짜 YYYY-MM-DD. 이상한 값이면 null
String? koreanDate(String? iso) {
  if (iso == null) return null;
  final d = DateTime.tryParse(iso);
  if (d == null) return null;
  final k = d.toUtc().add(const Duration(hours: 9));
  String two(int n) => n.toString().padLeft(2, '0');
  return '${k.year}-${two(k.month)}-${two(k.day)}';
}

/// 한국어 이름으로 명소 정보를 찾아 화면 모양으로. 서버 자료에 없으면 null(카드를 그리지 않음).
SpotInfoView? spotInfoFor(String nameKo, List<CoastSpot> list) {
  for (final s in list) {
    if (s.name != nameKo) continue;
    final verified = s.infoStatus == '확인됨';
    final address = _clean(s.address);
    final open = _openKinds.contains(s.kind);
    final facts = [
      for (final (key, v) in [('hours', s.hours), ('fee', s.fee), ('closed', s.closedDays)])
        if (_clean(v) != null) (key: key, value: _clean(v)!),
    ];
    final missing = verified
        ? const <String>[]
        : [
            if (address == null) 'address',
            if (!open && _clean(s.hours) == null) 'hours',
            if (!open && _clean(s.fee) == null) 'fee',
          ];
    final url = s.officialUrl;
    final stay = s.stayMinutes;
    return SpotInfoView(
      address: address,
      stayMinutes: stay != null && stay > 0 ? stay : null,
      points: [for (final p in s.explorePoints) if (p.trim().isNotEmpty) p.trim()],
      alwaysOpen: open && _clean(s.hours) == null,
      facts: facts,
      verified: verified,
      missing: missing,
      officialUrl: url != null && RegExp(r'^https?://').hasMatch(url) ? url : null,
      source: _clean(s.infoSource),
      checkedAt: _clean(s.infoCheckedAt),
      updatedOn: koreanDate(s.updatedAt),
    );
  }
  return null;
}

/// 추천 시간 글: 90 → '추천 1시간 30분'. 값이 없으면 null(줄을 숨김)
String? stayLabel(int? minutes, Lang lang) {
  if (minutes == null || minutes <= 0) return null;
  String t(String k) => spotInfoLabel(k, lang);
  final h = minutes ~/ 60, m = minutes % 60;
  final time = [if (h > 0) '$h${t('h')}', if (m > 0) '$m${t('m')}'].join(t('sep'));
  return '${t('stay')} $time';
}

/// 검증 필요 줄: '검증 필요 · 주소 · 운영시간 · 요금'. 확인됨이면 null
String? verifyLabel(SpotInfoView view, Lang lang) {
  if (view.verified) return null;
  return [spotInfoLabel('verify', lang), for (final m in view.missing) spotInfoLabel(m, lang)].join(' · ');
}

/// 맨 아래 출처 줄. 공공 자료로 확인했으면 '출처 · 확인한 날', 아니면 우리 소개 글과 자료 갱신 날
String sourceLabel(SpotInfoView view, Lang lang) {
  String t(String k) => spotInfoLabel(k, lang);
  if (view.source != null) {
    return ['${t('source')}: ${view.source}', if (view.checkedAt != null) '${t('checked')}: ${view.checkedAt}'].join(' · ');
  }
  return ['${t('source')}: ${t('ownData')}', if (view.updatedOn != null) '${t('updated')}: ${view.updatedOn}'].join(' · ');
}

/// 지금 보여 주는 그림의 종류. AI 실사화 이미지를 대신 보여 주면 'ai', 아니면 서버 칸(없으면 출처 글로 짐작)
String? imageKindFor(String nameKo, List<CoastSpot> list, {required bool aiShown}) {
  if (aiShown) return 'ai';
  for (final s in list) {
    if (s.name != nameKo) continue;
    if (const {'photo', 'illustration', 'ai'}.contains(s.imageKind)) return s.imageKind;
    return s.imageCredit == '직접 그린 그림' ? 'illustration' : null;
  }
  return null;
}

/// 사진 위 배지 글. 종류를 모르면 null(배지 없음)
String? imageBadge(String? kind, Lang lang) => kind == null ? null : spotInfoLabel('image.$kind', lang);
