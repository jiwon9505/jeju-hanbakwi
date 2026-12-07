// 서버와 통하는 유일한 문: 화면과 컨트롤러는 http 를 직접 부르지 않고 여기 메서드만 씁니다.
// 새 서버 주소를 쓰려면 docs/api.md 를 먼저 고치고 이 파일에 메서드를 하나 더하세요.

import 'dart:convert';

import 'package:http/http.dart' as http;

import '../config.dart';
import '../models/kid_trip.dart';
import '../models/server_data.dart';

/// 서버가 돌려준 오류(또는 서버에 닿지 못한 상황)를 한국어 메시지로 담습니다.
class ApiException implements Exception {
  final String message;
  final int? statusCode; // 서버에 닿지 못했으면 null

  const ApiException(this.message, {this.statusCode});

  @override
  String toString() => message;
}

/// 서버(FastAPI)와 통하는 **유일한 문**. docs/api.md 의 주소를 하나씩 메서드로 만들었습니다.
/// [client] 를 밖에서 넣을 수 있게 해 두면 테스트에서 가짜 서버를 꽂을 수 있습니다.
class ApiClient {
  ApiClient({http.Client? client, String? baseUrl})
      : _client = client ?? http.Client(),
        baseUrl = baseUrl ?? Config.apiUrl;

  final http.Client _client;
  final String baseUrl;

  /// 꼬마 탐험대 해안 명소 전체 (20곳 남짓이라 한 번에 받습니다)
  Future<List<CoastSpot>> getCoastSpots() async {
    final json = await _get('/coast-spots') as Map<String, dynamic>;
    return [for (final i in (json['items'] as List).cast<Map<String, dynamic>>()) CoastSpot.fromJson(i)];
  }

  /// 마을어장 생물 조사 요약 32칸 (분류 × 권역 × 계절)
  Future<List<SeaLifeStat>> getSeaLife() async {
    final json = await _get('/sea-life') as Map<String, dynamic>;
    return [for (final i in (json['items'] as List).cast<Map<String, dynamic>>()) SeaLifeStat.fromJson(i)];
  }

  /// 오늘의 바다 신호등: 권역 4곳 파고 · 바람 · 비 (Open-Meteo, 서버가 30분씩 저장)
  Future<SeaConditions> getSeaConditions() async =>
      SeaConditions.fromJson(await _get('/sea-conditions') as Map<String, dynamic>);

  /// 금어기 목록과 법령 이름 · 주소 (금어기 퀴즈)
  Future<ClosedSeasonList> getClosedSeasons() async =>
      ClosedSeasonList.fromJson(await _get('/closed-seasons') as Map<String, dynamic>);

  /// 고른 나이대의 탐험 미션 전체 (22곳 × 2~3개라 한 번에 받고, 명소별로는 화면에서 고릅니다)
  Future<List<Mission>> getMissions(String age) async {
    final json = await _get('/missions?age=$age') as Map<String, dynamic>;
    return [for (final i in (json['items'] as List).cast<Map<String, dynamic>>()) Mission.fromJson(i)];
  }

  /// 바당이 플래너: 해안 명소로 아이와 다닐 1~3일 일정 (POST /kid-trip/plan, 규칙 방식)
  Future<KidTripPlan> planKidTrip(KidTripRequest req) async =>
      KidTripPlan.fromJson(await _send('/kid-trip/plan', body: req.toJson()) as Map<String, dynamic>);

  Future<dynamic> _get(String path) => _send(path);

  /// [body] 가 있으면 POST(JSON), 없으면 GET
  Future<dynamic> _send(String path, {Map<String, dynamic>? body}) async {
    final http.Response response;
    try {
      final uri = Uri.parse('$baseUrl$path');
      final request = body == null
          ? _client.get(uri, headers: {'Accept': 'application/json'})
          : _client.post(uri, headers: {'Accept': 'application/json', 'Content-Type': 'application/json'}, body: jsonEncode(body));
      response = await request.timeout(const Duration(seconds: 30));
    } catch (_) {
      // 서버가 꺼져 있거나 주소가 틀린 경우. 앱이 죽지 않고 안내 문구를 보여 주게 합니다.
      throw const ApiException('서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.');
    }
    // 한글이 깨지지 않도록 바이트를 직접 UTF-8 로 풉니다.
    final text = utf8.decode(response.bodyBytes);
    if (response.statusCode >= 200 && response.statusCode < 300) return jsonDecode(text);
    throw ApiException('문제가 생겼어요. (오류 ${response.statusCode})', statusCode: response.statusCode);
  }

  void close() => _client.close();
}
