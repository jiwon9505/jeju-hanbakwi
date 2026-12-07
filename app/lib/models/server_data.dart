// 서버가 돌려주는 자료의 모양 (docs/api.md 의 CoastSpot · /sea-life · /closed-seasons).

/// 해안 명소 — 화면은 이 중 사진 네 칸(주소 · 만든 이 · 라이선스 · 원본)만 씁니다.
class CoastSpot {
  const CoastSpot({
    required this.id,
    required this.name,
    this.kind = '',
    this.imageUrl,
    this.imageCredit,
    this.imageLicense,
    this.imageSourceUrl,
    this.officialUrl,
    this.address,
    this.stayMinutes,
    this.explorePoints = const [],
    this.imageKind,
    this.infoSource,
    this.infoCheckedAt,
    this.hours,
    this.fee,
    this.closedDays,
    this.infoStatus = '검증 필요',
    this.updatedAt,
  });

  final String id;
  final String name;
  final String kind; // beach · sight · port · island
  final String? imageUrl;
  final String? imageCredit;
  final String? imageLicense;
  final String? imageSourceUrl;
  final String? officialUrl;
  // 명소 정보 카드 칸(서버 마이그레이션 010). 옛 서버는 칸이 없어 기본값('검증 필요' · 빈 목록)이 됩니다.
  final String? address; // 공공 자료(TourAPI)에서 가져온 주소만
  final int? stayMinutes; // 추천 머무는 시간(분) — 사실이 아닌 어림값
  final List<String> explorePoints; // 소개 글에서 뽑은 탐험 포인트(한국어뿐)
  final String? imageKind; // photo · illustration · ai
  final String? infoSource;
  final String? infoCheckedAt; // YYYY-MM-DD
  final String? hours;
  final String? fee;
  final String? closedDays;
  final String infoStatus; // 확인됨 · 검증 필요
  final String? updatedAt; // ISO 8601

  factory CoastSpot.fromJson(Map<String, dynamic> j) => CoastSpot(
        id: j['id'] as String,
        name: j['name'] as String,
        kind: j['kind'] as String? ?? '',
        imageUrl: j['image_url'] as String?,
        imageCredit: j['image_credit'] as String?,
        imageLicense: j['image_license'] as String?,
        imageSourceUrl: j['image_source_url'] as String?,
        officialUrl: j['official_url'] as String?,
        address: j['address'] as String?,
        stayMinutes: (j['stay_minutes'] as num?)?.toInt(),
        explorePoints: ((j['explore_points'] as List?) ?? const []).whereType<String>().toList(),
        imageKind: j['image_kind'] as String?,
        infoSource: j['info_source'] as String?,
        infoCheckedAt: j['info_checked_at'] as String?,
        hours: j['hours'] as String?,
        fee: j['fee'] as String?,
        closedDays: j['closed_days'] as String?,
        infoStatus: j['info_status'] as String? ?? '검증 필요',
        updatedAt: j['updated_at'] as String?,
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

/// 명소별 · 나이대별 탐험 미션 하나 (GET /missions). 글(prompt · hint · answer)은 한국어로만 옵니다.
/// type: observe(관찰) · find(찾기) · quiz(퀴즈) · photo(사진). nearWater: 물가에 가야 하는 미션
class Mission {
  const Mission({required this.id, required this.spotId, required this.age, required this.type, required this.prompt, this.hint, this.answer, this.nearWater = false});

  final String id;
  final String spotId;
  final String age;
  final String type;
  final String prompt;
  final String? hint;
  final String? answer;
  final bool nearWater;

  factory Mission.fromJson(Map<String, dynamic> j) => Mission(
        id: j['id'] as String,
        spotId: j['spot_id'] as String,
        age: j['age'] as String,
        type: j['type'] as String,
        prompt: j['prompt'] as String,
        hint: j['hint'] as String?,
        answer: j['answer'] as String?,
        nearWater: j['near_water'] as bool? ?? false,
      );
}
