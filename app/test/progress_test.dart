// 탐험 수첩: 순수 함수(logic/progress_logic.dart), 진행 컨트롤러, 미션 '완료' → 홈 탭 수첩 화면.
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:jeju_hanbakwi/controllers/age_controller.dart';
import 'package:jeju_hanbakwi/controllers/progress_controller.dart';
import 'package:jeju_hanbakwi/logic/progress_logic.dart';
import 'package:jeju_hanbakwi/models/lang.dart';
import 'package:jeju_hanbakwi/speech.dart';

import 'support.dart';

const wol = Stamp(spot: 'C001', region: 'east', name: '월정리해변');
const seong = Stamp(spot: 'C002', region: 'east', name: '성산일출봉');
const hyeop = Stamp(spot: 'C010', region: 'west', name: '협재해수욕장');

Progress stamps(List<(String, Stamp)> list) => list.fold(Progress.empty, (p, e) => stampMission(p, e.$1, e.$2));

void main() {
  test('탐험가까지 남은 미션 (웹 missionsToExplorer 와 같음)', () {
    expect(missionsToExplorer(Progress.empty, 'east'), 2);
    expect(missionsToExplorer(stamps([('m1', wol)]), wol.region), 1);
    expect(missionsToExplorer(stamps([('m1', wol), ('m2', wol)]), wol.region), 0);
  });

  test('대장 새 한마디: 네 크루 · 네 언어 모두 있어요', () {
    for (final id in ['tewagi', 'gujaengi', 'sumbi', 'sungsungi']) {
      for (final l in Lang.values) {
        expect(crewDoneLine[id]![l]!.length, greaterThan(5));
      }
    }
  });

  group('수첩 저장 모양 (웹 lib/progress.ts 와 같음)', () {
    test('저장한 것을 그대로 다시 읽어요', () {
      final p = seeFriend(seeWord(stamps([('m1', wol)]), '불턱'), 'sora', '구쟁기(소라)');
      final back = Progress.decode(p.encode());
      expect(back.stamps, {'m1': wol});
      expect(back.words, ['불턱']);
      expect(back.friends, {'sora': '구쟁기(소라)'});
    });

    test('없거나 깨졌으면 빈 수첩, 모양이 틀린 칸만 버려요', () {
      expect(Progress.decode(null).isEmpty, isTrue);
      expect(Progress.decode('{깨짐').isEmpty, isTrue);
      expect(Progress.decode('[1]').isEmpty, isTrue);
      final p = Progress.decode('{"stamps":{"ok":{"spot":"C001","region":"east","name":"월정리해변"},'
          '"bad":{"spot":"C9","region":"moon","name":"x"},"nope":3},"words":["테왁",7],"friends":{"a":"소라","b":1}}');
      expect(p.stamps, {'ok': wol});
      expect(p.words, ['테왁']);
      expect(p.friends, {'a': '소라'});
    });

    test('같은 미션 · 낱말 · 친구는 한 번만(같은 객체)', () {
      final p = stamps([('m1', wol)]);
      expect(identical(stampMission(p, 'm1', wol), p), isTrue);
      final w = seeWord(p, '물질');
      expect(identical(seeWord(w, '물질'), w), isTrue);
      final f = seeFriend(p, 'sora', '소라');
      expect(identical(seeFriend(f, 'sora', '소라'), f), isTrue);
    });
  });

  group('배지 · 크루 성장 · 다음 이야기', () {
    test('한 명소에서 2개를 해야 명소 배지, 권역 배지는 그 권역 명소 배지 하나 이상', () {
      expect(placeBadges(stamps([('m1', wol)])), isEmpty);
      final p = stamps([('m1', wol), ('m2', wol), ('h1', hyeop)]);
      expect(placeBadges(p).map((b) => b.spot), ['C001']);
      expect(regionBadges(p), ['east']);
      expect(badgesByRegion(p), {'east': 1, 'west': 0, 'south': 0, 'north': 0});
      expect(spotProgress(p).map((s) => (s.spot, s.stamps)), [('C001', 2), ('C010', 1)]);
    });

    test('배지 0 새싹 → 1 탐험가 → 2 이상 대장, 있는 한마디보다 많이 열지 않음', () {
      expect([crewLevel(0), crewLevel(1), crewLevel(2), crewLevel(5)], ['sprout', 'explorer', 'captain', 'captain']);
      final p = stamps([('m1', wol), ('m2', wol), ('s1', seong), ('s2', seong)]);
      expect(crewLevel(badgesByRegion(p)['east']!), 'captain');
      expect(regionCrew['east'], 'tewagi');
      expect([unlockedLines('sprout', 1), unlockedLines('explorer', 1), unlockedLines('captain', 1), unlockedLines('captain', 3)], [0, 1, 1, 2]);
    });

    test('아직 안 간 첫 권역, 다 가 봤으면 null', () {
      expect(nextRegion(Progress.empty), 'east');
      expect(nextRegion(stamps([('m1', wol)])), 'west');
      final all = stamps([
        ('m1', wol),
        ('h1', hyeop),
        ('s', const Stamp(spot: 'S', region: 'south', name: 's')),
        ('n', const Stamp(spot: 'N', region: 'north', name: 'n')),
      ]);
      expect(nextRegion(all), isNull);
    });

    test('네 언어 글이 같은 칸을 가지고, 예고 · 개수 글을 채워요', () {
      final keys = notebookText[Lang.ko]!.keys.toSet();
      for (final l in Lang.values) {
        expect(notebookText[l]!.keys.toSet(), keys, reason: '$l');
      }
      expect(nextStoryText(Lang.ko, '숨비', '남쪽'), '숨비가 남쪽 바다에서 기다려!');
      expect(nextStoryText(Lang.en, 'Sumbi', 'South'), 'Sumbi is waiting by the south sea!');
      expect(stampCountText(Lang.ko, 3), '스탬프 3개');
      expect(stampCountText(Lang.en, 1), '1 stamp');
    });
  });

  group('진행 컨트롤러', () {
    test('저장된 것을 읽고, 바뀌면 저장 · 처음부터는 빈 수첩', () async {
      final store = MemoryProgressStore(stamps([('m1', wol)]).encode());
      final c = ProgressController(store);
      await c.restore();
      expect(c.progress.stamps.keys, ['m1']);
      c.stamp('m2', wol);
      expect(Progress.decode(store.value).stamps.length, 2);
      c.seeWord('테왁');
      c.reset();
      expect(Progress.decode(store.value).isEmpty, isTrue);
      c.dispose();
    });
  });

  group('화면', () {
    final content = loadContent();

    Future<MemoryProgressStore> open(WidgetTester tester, {String? saved, bool down = false}) async {
      tester.view.physicalSize = const Size(390, 844);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.reset);
      tester.platformDispatcher.accessibilityFeaturesTestValue = FakeAccessibilityFeatures(disableAnimations: true);
      addTearDown(tester.platformDispatcher.clearAccessibilityFeaturesTestValue);
      final store = MemoryProgressStore(saved);
      await tester.pumpWidget(JejuApp(
        api: fakeApi(down: down),
        content: content,
        speaker: SilentSpeaker(),
        skipIntro: true,
        ageStore: MemoryAgeStore('lower'),
        progressStore: store,
      ));
      await tester.pumpAndSettle();
      return store;
    }

    Future<void> openNotebook(WidgetTester tester) async {
      await tester.tap(find.text('탐험 수첩'));
      await tester.pumpAndSettle();
    }

    testWidgets('빈 수첩: 스탬프 없음 글 · 테왁이 예고 · 처음부터 단추 없음', (tester) async {
      await open(tester);
      await openNotebook(tester);
      expect(find.textContaining('아직 스탬프가 없어요'), findsOneWidget);
      expect(find.text('테왁이가 동쪽 바다에서 기다려!'), findsOneWidget);
      expect(find.text('수첩 처음부터'), findsNothing);
    });

    testWidgets('우도 미션 2개 완료 → 명소 · 동쪽 배지, 테왁이 탐험가, 구쟁이 예고', (tester) async {
      final store = await open(tester);
      await tester.tap(find.descendant(of: find.byType(NavigationBar), matching: find.text('해안 지도')));
      await tester.pumpAndSettle();
      final udoRow = find.text('우도').last;
      final page = find.byType(Scrollable).hitTestable().first;
      await tester.scrollUntilVisible(udoRow, 300, scrollable: page);
      await tester.drag(page, const Offset(0, -250));
      await tester.pumpAndSettle();
      await tester.tap(udoRow);
      await tester.pumpAndSettle();
      for (var i = 0; i < 2; i++) {
        // 화면 위쪽으로 올려 떠 있는 단추(허니팁 · 바당이)에 가리지 않게
        final done = find.text('완료').first;
        await tester.ensureVisible(done);
        await tester.pumpAndSettle();
        await tester.tap(done);
        await tester.pumpAndSettle();
      }
      expect(find.text('스탬프 쾅!'), findsNWidgets(2));
      expect(Progress.decode(store.value).stamps.keys.toSet(), {'C010-lower-1', 'C010-lower-2'});
      expect(Progress.decode(store.value).stamps.values.first.region, 'east');

      await tester.tap(find.descendant(of: find.byType(NavigationBar), matching: find.text('홈')));
      await tester.pumpAndSettle();
      await openNotebook(tester);
      expect(find.text('🏅'), findsOneWidget);
      expect(find.text('🏆 동쪽 해안'), findsOneWidget);
      expect(find.text('🧭 탐험가'), findsOneWidget);
      expect(find.text('구쟁이가 서쪽 바다에서 기다려!'), findsOneWidget);
    });

    testWidgets('처음부터 → 한 번 더 묻고, 네 → 빈 수첩', (tester) async {
      final store = await open(tester, saved: seeWord(stamps([('m1', wol)]), '불턱').encode());
      await openNotebook(tester);
      expect(find.text('불턱'), findsWidgets);
      final reset = find.text('수첩 처음부터');
      await tester.ensureVisible(reset);
      await tester.pumpAndSettle();
      await tester.tap(reset);
      await tester.pumpAndSettle();
      expect(find.textContaining('되돌릴 수 없어요'), findsOneWidget);
      await tester.ensureVisible(find.text('네, 지울게요'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('네, 지울게요'));
      await tester.pumpAndSettle();
      expect(Progress.decode(store.value).isEmpty, isTrue);
      expect(find.text('수첩 처음부터'), findsNothing);
    });

    testWidgets('서버가 꺼져도 수첩이 열리고, 만난 바다 친구 이름만 보여요', (tester) async {
      await open(tester, down: true, saved: seeFriend(Progress.empty, 'sora', '구쟁기(소라)').encode());
      await openNotebook(tester);
      final err = find.textContaining('바다 친구 목록을 불러오지 못했어요');
      await tester.scrollUntilVisible(err, 300, scrollable: find.byType(Scrollable).hitTestable().first);
      expect(err, findsOneWidget);
      expect(find.text('구쟁기(소라)'), findsOneWidget);
    });
  });
}
