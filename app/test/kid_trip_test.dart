// 바당이 플래너: 계산(웹 kid-trip.test.ts 와 같은 규칙) · 서버 답 읽기 · 컨트롤러 상태.
import 'dart:async';

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/controllers/kid_trip_controller.dart';
import 'package:jeju_hanbakwi/logic/kid_trip_logic.dart';
import 'package:jeju_hanbakwi/models/kid_trip.dart';
import 'package:jeju_hanbakwi/models/lang.dart';

import 'support.dart';

void main() {
  group('요청 만들기 · 알림 · 날짜', () {
    test('글은 다듬어 300자까지, 일수는 1~3, 날짜는 YYYY-MM-DD 만', () {
      final r = buildTripRequest(message: '  협재 ${'가' * 400}  ', days: 7, companions: 'baby', date: '2027-7-1');
      expect(r.message.length, messageMax);
      expect(r.days, 3);
      expect(r.startDate, isNull);
      expect(buildTripRequest(message: '', days: 0, date: '2027-07-20').toJson(),
          {'message': '', 'days': 1, 'companions': null, 'start_date': '2027-07-20'});
    });
    test('아는 알림과 바당이의 답을 나눠 고르고, 모르는 코드는 버려요', () {
      const notes = ['look_only', 'boat', 'new_code', 'ask_official'];
      expect(knownNotes(notes), ['boat']);
      expect(answerNotes(notes), ['ask_official', 'look_only']);
    });
    test('날짜는 언어마다, 하루 밀리지 않게', () {
      expect(tripDate('2027-07-20', Lang.ko), '7월 20일 (화)');
      expect(tripDate('2027-07-20', Lang.en), 'Tue, Jul 20');
      expect(tripDate('nope', Lang.ko), isNull);
      expect(withN('{n}일째', 2), '2일째');
      expect(googleMapUrl('제주 아쿠아플라넷'), contains('query=%EC%A0%9C%EC%A3%BC%20'));
    });
    test('서버의 한국어 명소 이름을 고른 언어로, 모르면 그대로', () {
      final c = loadContent();
      expect(spotName(c, '협재해수욕장', 'west', Lang.en), isNot('협재해수욕장'));
      expect(spotName(c, '없는곳', 'west', Lang.en), '없는곳');
    });
  });

  test('서버 답 읽기: nearby 가 있는 날 · 없는 예전 날 모두', () async {
    final plan = await fakeApi().planKidTrip(buildTripRequest(message: '협재', days: 2));
    expect(plan.days.first.nearby.single.title, '아쿠아플라넷 제주');
    expect(plan.days.first.nearby.single.indoor, isTrue);
    expect(plan.days.last.nearby, isEmpty);
    expect(plan.days.last.items, isEmpty);
  });

  group('컨트롤러', () {
    test('짜는 중 → 짬, 다시 짜기면 처음으로', () async {
      final c = KidTripController(fakeApi().planKidTrip);
      final done = c.submit(buildTripRequest(message: '협재', days: 2));
      expect(c.status, TripStatus.loading);
      await done;
      expect(c.status, TripStatus.ok);
      expect(c.plan!.days, hasLength(2));
      expect(c.asked!.message, '협재');
      c.reset();
      expect((c.status, c.plan, c.asked), (TripStatus.idle, null, null));
    });
    test('서버가 꺼져 있으면 오류 상태로만(던지지 않아요)', () async {
      final c = KidTripController(fakeApi(down: true).planKidTrip);
      await c.submit(buildTripRequest(message: '', days: 1));
      expect(c.status, TripStatus.error);
      expect(c.plan, isNull);
    });
    test('여러 번 누르면 마지막 요청의 답만', () async {
      final first = Completer<KidTripPlan>();
      var calls = 0;
      final c = KidTripController((_) => ++calls == 1 ? first.future : Future.value(const KidTripPlan(days: [])));
      final a = c.submit(buildTripRequest(message: '처음', days: 1));
      await c.submit(buildTripRequest(message: '나중', days: 1));
      first.complete(const KidTripPlan(days: [KidTripDay(day: 1, region: 'east', items: [])]));
      await a;
      expect(c.asked!.message, '나중');
      expect(c.plan!.days, isEmpty);
    });
  });
}
