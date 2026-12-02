import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/config.dart';

/// 서버 주소 고르기 — 같은 env.json 으로 크롬과 에뮬레이터가 모두 연결되어야 합니다.
void main() {
  test('비어 있으면 웹(크롬)은 localhost, 에뮬레이터는 10.0.2.2', () {
    expect(resolveApiUrl('', isWeb: true), 'http://localhost:8000');
    expect(resolveApiUrl('', isWeb: false), 'http://10.0.2.2:8000');
  });
  test('크롬인데 에뮬레이터 주소가 적혀 있으면 localhost 로 바꾼다', () {
    expect(resolveApiUrl('http://10.0.2.2:8001', isWeb: true), 'http://localhost:8001');
    expect(resolveApiUrl('http://10.0.2.2:8000', isWeb: false), 'http://10.0.2.2:8000');
  });
  test('배포 주소 · PC IP 는 그대로, 앞뒤 공백과 끝의 / 는 뗀다', () {
    expect(resolveApiUrl(' https://example.vercel.app/ ', isWeb: false), 'https://example.vercel.app');
    expect(resolveApiUrl('http://192.168.0.10:8000', isWeb: false), 'http://192.168.0.10:8000');
  });
}
