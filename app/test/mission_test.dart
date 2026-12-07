// 나이대 + 탐험 미션: 순수 함수(logic/mission_logic.dart), 나이대 컨트롤러, 해안 지도 탭 화면.
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:jeju_hanbakwi/controllers/age_controller.dart';
import 'package:jeju_hanbakwi/logic/mission_logic.dart';
import 'package:jeju_hanbakwi/logic/progress_logic.dart';
import 'package:jeju_hanbakwi/models/lang.dart';
import 'package:jeju_hanbakwi/models/server_data.dart';
import 'package:jeju_hanbakwi/speech.dart';
import 'package:jeju_hanbakwi/widgets/badang_planner.dart';
import 'package:jeju_hanbakwi/widgets/notebook.dart';

import 'support.dart';

Mission mission(String id, String spot, bool nearWater) =>
    Mission(id: id, spotId: spot, age: 'lower', type: 'observe', prompt: id, nearWater: nearWater);

void main() {
  group('미션 고르기 (순수 함수)', () {
    final all = [mission('a', 'C001', false), mission('b', 'C001', true), mission('c', 'C004', true)];

    test('초록 · 노랑이면 그 명소 미션을 모두', () {
      for (final level in ['green', 'yellow']) {
        final r = missionsForSpot(all, 'C001', level);
        expect(r.shown.map((m) => m.id), ['a', 'b']);
        expect(r.hidden, 0);
      }
    });

    test('빨강 · 정보 없음이면 물가 미션을 숨기고 숨긴 수를 알려요', () {
      for (final level in ['red', 'unknown']) {
        expect(hidesWaterMissions(level), isTrue);
        final r = missionsForSpot(all, 'C001', level);
        expect(r.shown.map((m) => m.id), ['a']);
        expect(r.hidden, 1);
      }
      expect(missionsForSpot(all, null, 'green').shown, isEmpty); // 서버 꺼짐: 명소 id 없음
    });

    test('숨긴 까닭 글 · 나이대 → 플래너 companions · 저장 값 풀기', () {
      expect(hiddenNote(0, 'red', Lang.ko), isNull);
      expect(hiddenNote(2, 'red', Lang.ko), contains('빨강이라 물가 미션 2개'));
      expect(hiddenNote(1, 'unknown', Lang.ko), contains('못 불러와서'));
      expect(ageToCompanion('preschool'), 'preschool');
      expect(ageToCompanion('lower'), 'elementary');
      expect(ageToCompanion('upper'), 'elementary');
      expect(ageToCompanion(null), isNull);
      expect(ageToCompanion('teen'), 'teen');
      expect(plannerAges, ['preschool', 'lower', 'upper', 'teen']); // 0~3세는 없어요
      expect(parseAge('upper'), 'upper');
      expect(parseAge('baby'), isNull);
    });

    test('네 언어 모두 같은 글 칸이 있어요', () {
      for (final lang in Lang.values) {
        expect(missionText[lang]!.keys.toSet(), missionText[Lang.ko]!.keys.toSet(), reason: lang.name);
        expect(ageText[lang]!.keys.toSet(), ageText[Lang.ko]!.keys.toSet(), reason: lang.name);
      }
    });
  });

  group('나이대 컨트롤러', () {
    test('저장된 값이 없으면 한 번 묻고, 고르면 저장하고 미션을 불러요', () async {
      final store = MemoryAgeStore();
      final loaded = <String>[];
      final age = AgeController(store, onChanged: loaded.add);
      await age.restore();
      expect(age.asking, isTrue);
      age.choose('upper');
      expect((age.age, age.asking, store.value), ('upper', false, 'upper'));
      expect(loaded, ['upper']);
      age.choose('upper'); // 같은 값이면 다시 부르지 않아요
      expect(loaded, ['upper']);
    });

    test('저장된 값이 있으면 묻지 않고, 모르는 값은 무시해요', () async {
      final age = AgeController(MemoryAgeStore('lower'));
      await age.restore();
      expect((age.age, age.asking), ('lower', false));
      age.choose('baby');
      expect(age.age, 'lower');
    });

    test('api: /missions?age= 를 모양대로 풀어요', () async {
      final items = await fakeApi().getMissions('preschool');
      expect(items.map((m) => m.id), ['C010-preschool-1', 'C010-preschool-2']);
      expect((items.first.answer, items.last.nearWater), ('가짜 정답', true));
    });
  });

  group('해안 지도 탭 미션', () {
    final content = loadContent();

    Future<void> open(WidgetTester tester, {AgeStore? store, Map<String, dynamic>? sea, bool missionsDown = false}) async {
      tester.view.physicalSize = const Size(390, 844);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.reset);
      tester.platformDispatcher.accessibilityFeaturesTestValue = FakeAccessibilityFeatures(disableAnimations: true);
      addTearDown(tester.platformDispatcher.clearAccessibilityFeaturesTestValue);
      await tester.pumpWidget(JejuApp(
        api: fakeApi(sea: sea, missionsDown: missionsDown),
        content: content,
        speaker: SilentSpeaker(),
        skipIntro: true,
        ageStore: store ?? MemoryAgeStore('lower'),
      ));
      await tester.pumpAndSettle();
    }

    /// 해안 지도 탭 → 동쪽 목록에서 우도(가짜 서버의 C010) 고르기
    Future<void> openUdo(WidgetTester tester) async {
      await tester.tap(find.descendant(of: find.byType(NavigationBar), matching: find.text('해안 지도')));
      await tester.pumpAndSettle();
      final udoRow = find.text('우도').last;
      final page = find.byType(Scrollable).hitTestable().first;
      await tester.scrollUntilVisible(udoRow, 300, scrollable: page);
      // 떠 있는 단추(허니팁 · 바당이)에 가리지 않게 조금 더 올려요
      await tester.drag(page, const Offset(0, -250));
      await tester.pumpAndSettle();
      await tester.tap(udoRow);
      await tester.pumpAndSettle();
      await tester.scrollUntilVisible(find.text('탐험 미션'), -300, scrollable: find.byType(Scrollable).hitTestable().first);
      await tester.pumpAndSettle();
    }

    testWidgets('처음이면 나이대 창이 뜨고, 고르면 머리말 단추에 나이가 보여요', (tester) async {
      final store = MemoryAgeStore();
      await open(tester, store: store);
      expect(find.text('탐험대원은 몇 살이에요?'), findsOneWidget);
      expect(find.byType(BadangPlannerButton), findsNothing); // 떠 있는 단추가 창을 가리지 않게
      expect(find.text('나중에 고를게요').hitTestable(), findsOneWidget);
      await tester.tap(find.text('초등 고학년'));
      await tester.pumpAndSettle();
      expect(find.text('탐험대원은 몇 살이에요?'), findsNothing);
      expect(store.value, 'upper');
      expect(find.byType(BadangPlannerButton), findsOneWidget); // 창을 닫으면 다시 보여요
      expect(find.text('10~12세'), findsOneWidget); // 머리말 단추
    });

    testWidgets('노랑이면 물가 미션까지 모두, 정답은 눌러야 보여요', (tester) async {
      await open(tester);
      await openUdo(tester);
      expect(find.text('lower 미션 1'), findsOneWidget);
      expect(find.text('lower 미션 2'), findsOneWidget);
      expect(find.text('물가'), findsOneWidget);
      expect(find.textContaining('가짜 정답'), findsNothing);
      await tester.tap(find.text('▸ 정답 보기'));
      await tester.pumpAndSettle();
      expect(find.textContaining('가짜 정답'), findsOneWidget);
    });

    testWidgets('미션을 마치면 그 자리에서 탐험 수첩을 열 수 있어요', (tester) async {
      await open(tester);
      await openUdo(tester);
      final n = notebookText[Lang.ko]!;
      expect(find.text(n['open']!), findsNothing);
      final done = find.text(n['done']!).first;
      await tester.ensureVisible(done);
      await tester.tap(done);
      await tester.pumpAndSettle();
      final go = find.text(n['open']!).first;
      await tester.ensureVisible(go);
      await tester.tap(go);
      await tester.pumpAndSettle();
      expect(find.byType(NotebookPage), findsOneWidget);
    });

    testWidgets('빨강이면 물가 미션을 숨기고 까닭을 알려요', (tester) async {
      final red = {
        ...sampleSea,
        'items': [
          {'region': 'east', 'level': 'red', 'wave_m': 2.0, 'wind_ms': 15.0, 'rain_prob': 80, 'reasons': ['wave', 'wind']},
        ],
      };
      await open(tester, sea: red);
      await openUdo(tester);
      expect(find.text('lower 미션 1'), findsOneWidget);
      expect(find.text('lower 미션 2'), findsNothing);
      expect(find.textContaining('빨강이라 물가 미션 1개를 숨겼어요'), findsOneWidget);
    });

    testWidgets('미션을 못 불러오면 오류 글, 카드 나머지는 그대로', (tester) async {
      await open(tester, missionsDown: true);
      await openUdo(tester);
      expect(find.textContaining('미션을 불러오지 못했어요'), findsOneWidget);
      expect(find.text('lower 미션 1'), findsNothing);
    });
  });
}
