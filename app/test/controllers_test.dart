// 화면 없이 상태(컨트롤러)와 서버 문(api_client)을 시험합니다.
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/controllers/beach_game_controller.dart';
import 'package:jeju_hanbakwi/controllers/load_controller.dart';
import 'package:jeju_hanbakwi/controllers/story_player_controller.dart';
import 'package:jeju_hanbakwi/logic/beach_game.dart';

import 'support.dart';

void main() {
  group('api_client', () {
    test('세 주소를 불러 모양대로 풀어요', () async {
      final api = fakeApi();
      final coast = await api.getCoastSpots();
      expect(coast.single.name, '우도');
      expect(coast.single.imageUrl, '/coast/C010.svg');
      final sea = await api.getSeaLife();
      expect(sea, hasLength(32));
      expect(sea.firstWhere((c) => c.taxon == 'seaweed').density, isNull);
      final closed = await api.getClosedSeasons();
      expect(closed.items.first.localName, '구쟁기');
      expect(closed.law, contains('별표 1'));
    });
    test('서버가 꺼져 있으면 한국어 안내를 담은 ApiException', () async {
      expect(fakeApi(down: true).getSeaLife(), throwsA(isA<ApiException>()));
    });
  });

  group('LoadController', () {
    test('불러오는 중 → 됨', () async {
      final c = LoadController(fakeApi().getCoastSpots);
      expect(c.status, LoadStatus.loading);
      await c.load();
      expect(c.status, LoadStatus.ok);
      expect(c.value, hasLength(1));
    });
    test('서버가 꺼져 있으면 오류 상태로만 알리고 던지지 않아요', () async {
      final c = LoadController(fakeApi(down: true).getCoastSpots);
      await c.load();
      expect(c.status, LoadStatus.error);
      expect(c.value, isNull);
    });
  });

  group('StoryPlayerController', () {
    test('시간이 흐르면 컷이 바뀌고, 끝나면 멈췄다가 누르면 처음부터', () {
      final p = StoryPlayerController([1000, 1000, 1000]);
      addTearDown(p.dispose);
      expect(p.playing, isTrue);
      p.tick(1500);
      expect(p.shot, 1);
      p.tick(5000);
      expect(p.ended, isTrue);
      expect(p.playing, isFalse);
      p.toggle();
      expect(p.elapsed, 0);
      expect(p.playing, isTrue);
    });
    test('멈춘 동안은 시간이 흐르지 않고, 장면 넘기기는 컷의 처음으로', () {
      final p = StoryPlayerController([1000, 1000, 1000], autoStart: false);
      addTearDown(p.dispose);
      p.tick(500);
      expect(p.elapsed, 0);
      p.step(1);
      expect(p.elapsed, 1000);
      p.step(1);
      p.step(1);
      expect(p.shot, 2); // 마지막 컷에서 더 가지 않아요
    });
  });

  group('BeachGameController', () {
    test('친구를 건드리면 도리도리 번호가 늘고, 다 주우면 별, 다시 하기는 새 배치', () {
      final g = BeachGameController();
      addTearDown(g.dispose);
      final friend = g.round.items.firstWhere((it) => !isTrash(it.kind));
      expect(g.press(friend.id), LastTap.friend);
      expect(g.press(friend.id), LastTap.friend);
      expect(g.nope, (id: friend.id, n: 2));
      for (final it in g.round.items.where((x) => isTrash(x.kind))) {
        g.press(it.id);
      }
      expect(g.done, isTrue);
      expect(g.stars, 2);
      expect(g.press(friend.id), isNull); // 끝난 판은 그대로
      final firstX = g.round.items.first.x;
      g.again();
      expect(g.done, isFalse);
      expect(g.round.items.first.x, isNot(firstX));
    });
  });
}
