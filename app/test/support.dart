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

/// 주소마다 정해 둔 응답을 주는 가짜 서버. [down] 이면 서버가 꺼진 것처럼 연결 오류를 냅니다.
ApiClient fakeApi({bool down = false}) {
  final client = MockClient((req) async {
    if (down) throw http.ClientException('서버 꺼짐');
    final body = switch (req.url.path) {
      '/coast-spots' => sampleCoast,
      '/sea-life' => sampleSeaLife,
      '/closed-seasons' => sampleClosed,
      _ => null,
    };
    if (body == null) return http.Response('{"detail":"없음"}', 404);
    return http.Response.bytes(utf8.encode(jsonEncode(body)), 200, headers: {'content-type': 'application/json'});
  });
  return ApiClient(client: client, baseUrl: 'http://test');
}
