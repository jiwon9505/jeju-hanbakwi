// 오늘의 바다 신호등: 응답 읽기, 정보 없음 대체, 글 만들기. 웹 sea-signal.test.ts 와 같은 약속.
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/logic/sea_signal_logic.dart';
import 'package:jeju_hanbakwi/models/lang.dart';
import 'package:jeju_hanbakwi/models/server_data.dart';

import 'support.dart';

void main() {
  test('서버 응답을 읽어요 (/sea-conditions)', () async {
    final data = await fakeApi().getSeaConditions();
    expect(data.items.map((i) => i.level), ['yellow', 'green']);
    expect(data.items.first.rainProb, 100);
    expect(data.links.map((l) => l.key), ['sea_weather', 'tide']);
    expect(data.fetchedAt, startsWith('2026-12-07T09:32'));
  });

  test('서버가 꺼지면 던지고(컨트롤러가 오류 상태로), 신호는 정보 없음', () async {
    await expectLater(fakeApi(down: true).getSeaConditions(), throwsA(anything));
    expect(signalFor(null, 'north').level, 'unknown');
  });

  test('응답에 없는 권역 · 모르는 색은 "안전"이 아니라 정보 없음', () {
    const data = SeaConditions(items: [SeaCondition(region: 'east', level: 'purple')]);
    expect(signalFor(data, 'east').level, 'unknown');
    expect(signalFor(data, 'south').level, 'unknown');
  });

  test('값 줄 · 까닭 · 시각 · 링크 이름', () {
    const c = SeaCondition(region: 'east', level: 'yellow', waveM: 1.48, windMs: 7.0, rainProb: 100, reasons: ['wave', 'rain']);
    expect(measureLine(c, Lang.ko), '파도 1.5m · 바람 7m/s · 비 올 확률 100%');
    expect(measureLine(const SeaCondition(region: 'south', level: 'unknown', windMs: 3), Lang.en), 'Waves n/a · Wind 3m/s · Rain chance n/a');
    expect(reasonLine(c, Lang.ko), '파도 높음 · 비 올 수 있음');
    expect(fetchedLabel('2026-12-07T09:32:57+09:00', Lang.ko), '09:32 기준');
    expect(fetchedLabel('2026-12-07T09:32:57+09:00', Lang.en), 'as of 09:32');
    expect(fetchedLabel(null, Lang.ja), '');
    expect(linkLabel('tide', Lang.ko), '바다누리 물때');
    expect(linkLabel('other', Lang.zh), 'other');
  });

  test('네 언어 모두 같은 글 이름을 갖고, 한국어 초록에 "안전" 이 없어요', () {
    final keys = signalText[Lang.ko]!.keys.toSet();
    for (final lang in Lang.values) {
      expect(signalText[lang]!.keys.toSet(), keys, reason: lang.name);
    }
    expect(sigText(Lang.ko, 'level.green'), isNot(contains('안전')));
  });
}
