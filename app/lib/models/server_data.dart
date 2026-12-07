// 서버가 돌려주는 자료의 모양 (docs/api.md 의 CoastSpot · /sea-life · /closed-seasons).

/// 해안 명소 — 화면은 이 중 사진 네 칸(주소 · 만든 이 · 라이선스 · 원본)만 씁니다.
class CoastSpot {
  const CoastSpot({
    required this.id,
    required this.name,
    this.imageUrl,
    this.imageCredit,
    this.imageLicense,
    this.imageSourceUrl,
  });

  final String id;
  final String name;
  final String? imageUrl;
  final String? imageCredit;
  final String? imageLicense;
  final String? imageSourceUrl;

  factory CoastSpot.fromJson(Map<String, dynamic> j) => CoastSpot(
        id: j['id'] as String,
        name: j['name'] as String,
        imageUrl: j['image_url'] as String?,
        imageCredit: j['image_credit'] as String?,
        imageLicense: j['image_license'] as String?,
        imageSourceUrl: j['image_source_url'] as String?,
      );
}

/// 마을어장 생물 조사 요약 한 칸 (분류 × 권역 × 계절)
class SeaLifeStat {
  const SeaLifeStat({
    required this.taxon,
    required this.region,
    required this.season,
    required this.samples,
    required this.speciesCount,
    this.density,
    this.biomass,
    this.topSpecies = const [],
    this.catchSpecies = const [],
    this.years = const [],
    this.fishSpecies = const [],
    this.fishCount,
    this.fishDays,
  });

  final String taxon; // benthos · seaweed
  final String region; // east · west · south · north
  final String season; // spring · summer · autumn · winter
  final int samples;
  final int speciesCount;
  final double? density; // 해조류는 null
  final double? biomass;
  final List<String> topSpecies;
  final List<String> catchSpecies;
  final List<int> years;
  final List<String> fishSpecies;
  final int? fishCount;
  final int? fishDays;

  factory SeaLifeStat.fromJson(Map<String, dynamic> j) => SeaLifeStat(
        taxon: j['taxon'] as String,
        region: j['region'] as String,
        season: j['season'] as String,
        samples: (j['samples'] as num).toInt(),
        speciesCount: (j['species_count'] as num).toInt(),
        density: (j['density'] as num?)?.toDouble(),
        biomass: (j['biomass'] as num?)?.toDouble(),
        topSpecies: List<String>.from(j['top_species'] as List? ?? const []),
        catchSpecies: List<String>.from(j['catch_species'] as List? ?? const []),
        years: [for (final y in j['years'] as List? ?? const []) (y as num).toInt()],
        fishSpecies: List<String>.from(j['fish_species'] as List? ?? const []),
        fishCount: (j['fish_count'] as num?)?.toInt(),
        fishDays: (j['fish_days'] as num?)?.toInt(),
      );
}

/// 금어기 한 줄 (수산자원관리법 시행령 별표 1)
class ClosedSeason {
  const ClosedSeason({
    required this.id,
    required this.name,
    this.localName,
    required this.group,
    required this.start,
    required this.end,
    this.scope = 'jeju',
    this.exceptionWhere,
    this.exceptionStart,
    this.exceptionEnd,
    this.mayChange = false,
  });

  final String id;
  final String name;
  final String? localName;
  final String group; // benthos · fish · seaweed
  final String start; // "MM-DD"
  final String end; // "MM-DD" — start 보다 앞이면 다음 해까지
  final String scope; // jeju · all
  final String? exceptionWhere;
  final String? exceptionStart;
  final String? exceptionEnd;
  final bool mayChange;

  factory ClosedSeason.fromJson(Map<String, dynamic> j) => ClosedSeason(
        id: j['id'] as String,
        name: j['name'] as String,
        localName: j['local_name'] as String?,
        group: j['group'] as String,
        start: j['start'] as String,
        end: j['end'] as String,
        scope: j['scope'] as String? ?? 'jeju',
        exceptionWhere: j['exception_where'] as String?,
        exceptionStart: j['exception_start'] as String?,
        exceptionEnd: j['exception_end'] as String?,
        mayChange: j['may_change'] == true,
      );
}

class ClosedSeasonList {
  const ClosedSeasonList({required this.items, required this.law, required this.sourceUrl});
  final List<ClosedSeason> items;
  final String law;
  final String sourceUrl;

  factory ClosedSeasonList.fromJson(Map<String, dynamic> j) => ClosedSeasonList(
        items: [for (final i in (j['items'] as List).cast<Map<String, dynamic>>()) ClosedSeason.fromJson(i)],
        law: j['law'] as String? ?? '',
        sourceUrl: j['source_url'] as String? ?? '',
      );
}

/// 오늘의 바다 신호등 — 권역 하나 (GET /sea-conditions). level: green · yellow · red · unknown
class SeaCondition {
  const SeaCondition({required this.region, required this.level, this.waveM, this.windMs, this.rainProb, this.reasons = const []});

  final String region;
  final String level;
  final double? waveM;
  final double? windMs;
  final int? rainProb;
  final List<String> reasons; // wave · wind · rain

  factory SeaCondition.fromJson(Map<String, dynamic> j) => SeaCondition(
        region: j['region'] as String,
        level: j['level'] as String,
        waveM: (j['wave_m'] as num?)?.toDouble(),
        windMs: (j['wind_ms'] as num?)?.toDouble(),
        rainProb: (j['rain_prob'] as num?)?.toInt(),
        reasons: (j['reasons'] as List? ?? const []).cast<String>(),
      );
}

/// 권역 4곳 신호와 받은 시각 · 출처 · 공식 링크. 모두 실패하면 fetchedAt 이 null.
class SeaConditions {
  const SeaConditions({required this.items, this.fetchedAt, this.source = '', this.links = const []});

  final List<SeaCondition> items;
  final String? fetchedAt;
  final String source;
  final List<({String key, String url})> links;

  factory SeaConditions.fromJson(Map<String, dynamic> j) => SeaConditions(
        items: [for (final i in (j['items'] as List).cast<Map<String, dynamic>>()) SeaCondition.fromJson(i)],
        fetchedAt: j['fetched_at'] as String?,
        source: j['source'] as String? ?? '',
        links: [
          for (final l in (j['official_links'] as List? ?? const []).cast<Map<String, dynamic>>()) (key: l['key'] as String, url: l['url'] as String),
        ],
      );
}
