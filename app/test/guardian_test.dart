// 보호자 한눈 보기: 네 권역 신호 · 정보 없음 대체 · 기존 문구로 만든 안전수칙 · 긴급 전화. 웹 guardian.test.ts 와 같은 약속.
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/logic/guardian_logic.dart';
import 'package:jeju_hanbakwi/logic/sea_signal_logic.dart';
import 'package:jeju_hanbakwi/models/explorer_content.dart';
import 'package:jeju_hanbakwi/models/lang.dart';
import 'package:jeju_hanbakwi/models/server_data.dart';

import 'support.dart';

void main() {
  final content = loadContent();

  test('네 권역을 동 · 서 · 남 · 북 순서로, 빠진 권역은 정보 없음', () {
    const data = SeaConditions(items: [SeaCondition(region: 'east', level: 'green'), SeaCondition(region: 'south', level: 'red')]);
    final list = guardianSignals(data, content.regionOrder);
    expect(list.map((s) => s.region), [Region.east, Region.west, Region.south, Region.north]);
    expect(list.map((s) => s.level), ['green', 'unknown', 'red', 'unknown']);
  });

  test("서버가 꺼지면(null) 넷 다 '정보 없음 — 공식 안내 확인' — 안전으로 보이지 않아요", () {
    expect(guardianSignals(null, content.regionOrder).every((s) => s.level == 'unknown'), isTrue);
    expect(guardianLevelLabel('unknown', Lang.ko), '정보 없음 — 공식 안내 확인');
    expect(guardianLevelLabel('purple', Lang.ko), '정보 없음 — 공식 안내 확인');
    expect(guardianLevelLabel('green', Lang.ko), sigText(Lang.ko, 'level.green'));
  });

  test('안전수칙 5개는 기존 문구 그대로, 4개 언어 모두 빈 글 · 키 그대로인 글이 없어요', () {
    for (final lang in Lang.values) {
      final t = content.ui(lang);
      final rules = guardianRules(t);
      expect(rules, hasLength(5));
      for (final r in rules) {
        expect(r.trim(), isNotEmpty);
        expect(guardianRuleKeys.contains(r), isFalse, reason: '$lang 에 문구가 없어 키가 그대로 나옴: $r');
      }
    }
    final ko = content.ui(Lang.ko);
    expect(guardianRules(ko).first, ko['safeWater']);
    expect(guardianRules(ko).last, '${ko['r3']}: ${ko['r3d']}');
  });

  test('긴급 전화는 119 · 112 · 1330 순서, 이름 앞 번호는 빼요', () {
    for (final lang in Lang.values) {
      expect(guardianContacts(content.contacts, content.ui(lang)).map((c) => c.number), ['119', '112', '1330']);
    }
    final first = guardianContacts(content.contacts, content.ui(Lang.ko)).first;
    expect((first.tel, first.urgent, first.name), ('119', true, '긴급 구조'));
  });

  test('보호자 문구는 4개 언어 모두 같은 칸', () {
    final keys = guardianText[Lang.ko]!.keys.toSet();
    for (final lang in Lang.values) {
      expect(guardianText[lang]!.keys.toSet(), keys);
      expect(guardianText[lang]!.values.every((v) => v.isNotEmpty), isTrue);
    }
  });
}
