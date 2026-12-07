// 명소 정보 카드: 응답 읽기, 검증 필요 · 상시 개방, 글 만들기. 웹 spot-info.test.ts 와 같은 약속.
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/logic/spot_info_logic.dart';
import 'package:jeju_hanbakwi/models/lang.dart';
import 'package:jeju_hanbakwi/models/server_data.dart';

Map<String, dynamic> _json([Map<String, dynamic> over = const {}]) => {
      'id': 'C006', 'name': '성산일출봉', 'kind': 'sight', 'image_credit': '직접 그린 그림',
      'official_url': 'https://www.visitjeju.net/a', 'address': null, 'stay_minutes': 60,
      'explore_points': ['바다 위로 솟은 분화구', ' 일출 '], 'image_kind': 'illustration',
      'info_source': null, 'info_checked_at': null, 'hours': null, 'fee': null, 'closed_days': null,
      'info_status': '검증 필요', 'updated_at': '2026-12-06T16:30:00+00:00',
      ...over,
    };

CoastSpot _spot([Map<String, dynamic> over = const {}]) => CoastSpot.fromJson(_json(over));

void main() {
  test('확인 안 된 명소: 주소 · 운영시간 · 요금이 검증 필요, 공식 링크, 탐험 포인트는 다듬어서', () {
    final v = spotInfoFor('성산일출봉', [_spot()])!;
    expect(v.verified, isFalse);
    expect(v.missing, ['address', 'hours', 'fee']);
    expect(v.points, ['바다 위로 솟은 분화구', '일출']);
    expect(v.alwaysOpen, isFalse);
    expect(v.officialUrl, 'https://www.visitjeju.net/a');
  });

  test('해변 · 포구는 운영시간 · 요금을 묻지 않고 상시 개방', () {
    final v = spotInfoFor('모슬포항', [_spot({'name': '모슬포항', 'kind': 'port'})])!;
    expect(v.alwaysOpen, isTrue);
    expect(v.missing, ['address']);
  });

  test('확인된 명소: 값 있는 운영 정보만, 검증 필요 없음', () {
    final v = spotInfoFor('성산일출봉', [
      _spot({'address': '서귀포시 성산읍', 'hours': '07:00~20:00', 'fee': ' ', 'info_status': '확인됨', 'info_source': 'TourAPI', 'info_checked_at': '2026-12-07'}),
    ])!;
    expect(v.address, '서귀포시 성산읍');
    expect(v.facts.map((f) => f.key), ['hours']);
    expect(verifyLabel(v, Lang.ko), isNull);
    expect(sourceLabel(v, Lang.ja), '出典: TourAPI · 確認日: 2026-12-07');
  });

  test('옛 서버(새 칸 없음)나 이상한 링크도 죽지 않아요', () {
    final old = CoastSpot.fromJson({'id': 'C006', 'name': '성산일출봉', 'official_url': 'javascript:alert(1)'});
    final v = spotInfoFor('성산일출봉', [old])!;
    expect(v.points, isEmpty);
    expect(v.stayMinutes, isNull);
    expect(v.verified, isFalse);
    expect(v.officialUrl, isNull);
    expect(spotInfoFor('없는 곳', [old]), isNull);
  });

  test('글: 추천 시간 · 검증 필요 · 출처(한국 날짜)', () {
    expect(stayLabel(90, Lang.ko), '추천 1시간 30분');
    expect(stayLabel(60, Lang.en), 'Suggested 1 h');
    expect(stayLabel(40, Lang.ja), 'おすすめ 40分');
    expect(stayLabel(120, Lang.zh), '建議 2小時');
    expect(stayLabel(null, Lang.ko), isNull);
    final v = spotInfoFor('성산일출봉', [_spot()])!;
    expect(verifyLabel(v, Lang.ko), '검증 필요 · 주소 · 운영시간 · 요금');
    expect(verifyLabel(v, Lang.en), 'Needs checking · Address · Hours · Fee');
    expect(sourceLabel(v, Lang.ko), '출처: 직접 정리한 소개 글 · 자료 갱신: 2026-12-07');
    expect(koreanDate('nope'), isNull);
  });

  test('네 언어 모두 같은 글 칸', () {
    final keys = spotInfoText[Lang.ko]!.keys.toSet();
    for (final l in Lang.values) {
      expect(spotInfoText[l]!.keys.toSet(), keys);
    }
  });

  test('사진 배지: AI 를 보여 주면 AI, 아니면 서버 칸, 없으면 출처 글로 짐작', () {
    expect(imageKindFor('성산일출봉', [_spot()], aiShown: true), 'ai');
    expect(imageKindFor('성산일출봉', [_spot({'image_kind': 'photo'})], aiShown: false), 'photo');
    expect(imageKindFor('성산일출봉', [_spot({'image_kind': null})], aiShown: false), 'illustration');
    expect(imageKindFor('성산일출봉', [_spot({'image_kind': null, 'image_credit': '찍은 사람'})], aiShown: false), isNull);
    expect(imageBadge('illustration', Lang.ko), '그림');
    expect(imageBadge('ai', Lang.en), 'AI image');
    expect(imageBadge(null, Lang.ko), isNull);
  });
}
