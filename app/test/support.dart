// 테스트가 함께 쓰는 준비물: 문구 파일 읽기, 가짜 서버(응답을 미리 정해 둔 http 클라이언트).
import 'dart:convert';
import 'dart:io';

import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/models/explorer_content.dart';

/// 앱에 들어가는 content.json 을 그대로 읽습니다(flutter test 는 app 폴더에서 돌아갑니다).
ExplorerContent loadContent() => ExplorerContent.parse(File(contentAsset).readAsStringSync());

Map<String, dynamic> closedRow(String id, String name, String start, String end,
        {String group = 'benthos', String? localName, String? exWhere, String? exStart, String? exEnd, bool mayChange = false}) =>
    {
      'id': id, 'name': name, 'local_name': localName, 'group': group, 'start': start, 'end': end, 'scope': 'jeju',
      'exception_where': exWhere, 'exception_start': exStart, 'exception_end': exEnd, 'may_change': mayChange,
    };

final sampleCoast = {
  'items': [
    {
      'id': 'C010', 'name': '우도', 'kind': 'island', 'region': 'east', 'area': '제주시 우도면', 'lat': 33.5, 'lng': 126.95,
      'overview': '섬', 'kid_tip': '배를 탈 때 구명조끼', 'image_url': '/coast/C010.svg', 'image_credit': '직접 그린 그림',
      'image_license': 'CC0', 'image_source_url': '/coast/C010.svg',
    },
  ],
  'total': 1,
};

Map<String, dynamic> seaCell(String taxon, String region, String season,
        {int samples = 20, int species = 100, double? density = 50, double? biomass = 500, int? fishCount, List<String> fish = const []}) =>
    {
      'taxon': taxon, 'region': region, 'season': season, 'samples': samples, 'species_count': species,
      'density': density, 'biomass': biomass, 'top_species': ['보라성게', '소라'], 'catch_species': ['소라'],
      'years': [2015, 2021], 'fish_species': fish, 'fish_count': fishCount, 'fish_days': fishCount == null ? null : 80,
    };

final sampleSeaLife = {
  'items': [
    for (final r in ['east', 'west', 'south', 'north'])
      for (final s in ['spring', 'summer', 'autumn', 'winter']) ...[
        seaCell('benthos', r, s, fishCount: 40, fish: ['옥돔', '갈치'], samples: s == 'winter' ? 3 : 20),
        seaCell('seaweed', r, s, density: null, biomass: 2000),
      ],
  ],
  'total': 32,
};

final sampleSea = {
  'items': [
    {'region': 'east', 'level': 'yellow', 'wave_m': 1.48, 'wind_ms': 7.19, 'rain_prob': 100, 'reasons': ['wave', 'rain']},
    {'region': 'west', 'level': 'green', 'wave_m': 0.3, 'wind_ms': 2.0, 'rain_prob': 10, 'reasons': []},
  ],
  'fetched_at': '2026-12-07T09:32:57+09:00',
  'source': 'Open-Meteo',
  'source_url': 'https://open-meteo.com/',
  'official_links': [
    {'key': 'sea_weather', 'url': 'https://www.weather.go.kr/'},
    {'key': 'tide', 'url': 'https://www.khoa.go.kr/'},
  ],
};

final sampleClosed = {
  'items': [
    closedRow('sora', '소라', '06-01', '08-31', localName: '구쟁기', exWhere: '추자도', exStart: '07-01', exEnd: '08-31'),
    closedRow('abalone', '전복', '10-01', '12-31'),
    closedRow('sea_cucumber', '해삼', '07-01', '07-31'),
    closedRow('tilefish', '옥돔', '07-21', '08-20', group: 'fish'),
    closedRow('agar', '우뭇가사리', '11-01', '03-31', group: 'seaweed'),
  ],
  'total': 5,
  'law': '수산자원관리법 시행령 [별표 1]',
  'source_url': 'https://www.law.go.kr/법령/수산자원관리법시행령',
};

/// 바당이 플래너 답(docs/api.md 의 예). 둘째 날은 nearby 칸이 없는 예전 모양
final sampleTrip = {
  'days': [
    {
      'day': 1, 'date': '2027-07-20', 'region': 'west',
      'items': [
        {'slot': 'morning', 'spot_id': 'C017', 'name': '협재해수욕장', 'kind': 'beach', 'region': 'west', 'kid_tip': '해파리가 보이면 물에서 나와요'},
        {'slot': 'afternoon', 'spot_id': 'C015', 'name': '한담해안산책로', 'kind': 'sight', 'region': 'west', 'kid_tip': '난간 안쪽으로 걸어요',
         'travel': {'km': 9.1, 'road_km': 12.7, 'minutes': 20, 'approx': true}},
      ],
      'lunch': [
        {'name': '애월연어', 'dish': '초밥', 'query': '애월연어 애월', 'area': '제주시 애월읍 유수암리', 'match': 'town'},
      ],
      'nearby': [
        {'spot_id': 6, 'title': '아쿠아플라넷 제주', 'category': '문화시설', 'indoor': true, 'km': 1.8},
      ],
      'sea_level': null,
      'rainy_course': [
        {'spot_id': 5, 'title': '오설록 티뮤지엄', 'category': '문화시설', 'km': 8.5, 'minutes': 20, 'approx': true},
      ],
    },
    {'day': 2, 'date': '2027-07-21', 'region': 'north', 'items': [], 'rainy_course': []},
  ],
  'notes': ['easy_walk', 'ask_official', 'new_code', 'rest'],
  'mentioned': ['협재해수욕장'],
};

/// 탐험 미션(가짜 서버의 우도 C010, 나이대별): 멀리서 하는 퀴즈 하나 + 물가 관찰 하나
Map<String, dynamic> missionRow(String age, int n, String type, bool nearWater, {String? answer}) => {
      'id': 'C010-$age-$n', 'spot_id': 'C010', 'age': age, 'type': type,
      'prompt': '$age 미션 $n', 'hint': n == 1 ? '힌트 $n' : null, 'answer': answer, 'near_water': nearWater,
    };

Map<String, dynamic> sampleMissions(String age) => {
      'items': [missionRow(age, 1, 'quiz', false, answer: '가짜 정답'), missionRow(age, 2, 'observe', true)],
      'total': 2,
    };

/// 주소마다 정해 둔 응답을 주는 가짜 서버. [down] 이면 서버가 꺼진 것처럼 연결 오류를 냅니다.
/// [sea] 로 신호등 응답을 바꾸고, [missionsDown] 이면 /missions 만 500 을 돌려줍니다.
ApiClient fakeApi({bool down = false, Map<String, dynamic>? sea, bool missionsDown = false}) {
  final client = MockClient((req) async {
    if (down) throw http.ClientException('서버 꺼짐');
    if (missionsDown && req.url.path == '/missions') return http.Response('{"detail":"오류"}', 500);
    final body = switch (req.url.path) {
      '/coast-spots' => sampleCoast,
      '/sea-life' => sampleSeaLife,
      '/closed-seasons' => sampleClosed,
      '/sea-conditions' => sea ?? sampleSea,
      '/missions' => sampleMissions(req.url.queryParameters['age'] ?? 'lower'),
      '/kid-trip/plan' => sampleTrip,
      _ => null,
    };
    if (body == null) return http.Response('{"detail":"없음"}', 404);
    return http.Response.bytes(utf8.encode(jsonEncode(body)), 200, headers: {'content-type': 'application/json'});
  });
  return ApiClient(client: client, baseUrl: 'http://test');
}
