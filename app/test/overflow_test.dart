// 번역 넘침 시험: 네 언어 × 탭 다섯 개를 작은 휴대폰 폭(360)에서 끝까지 내려 보며, 글자가 칸 밖으로 넘치는 곳(노랑 · 검정 줄무늬)이 없는지 봅니다.
// 시험 기본 글꼴은 모든 글자가 정사각형이라 실제와 폭이 달라서, 앱에 넣은 돌담체 · Pretendard 를 불러 실제 폭으로 그립니다.
// (일본어 · 중국어 글자는 앱에도 글꼴이 없어 기기 글꼴로 그리므로, 시험에서는 한 글자 = 정사각형 — 실제 한자 · 가나 폭과 비슷)
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:jeju_hanbakwi/controllers/age_controller.dart';
import 'package:jeju_hanbakwi/models/lang.dart';
import 'package:jeju_hanbakwi/speech.dart';
import 'package:jeju_hanbakwi/theme.dart';

import 'support.dart';

Future<void> _loadFonts() async {
  for (final entry in KidFonts.files.entries) {
    final loader = FontLoader(entry.key);
    for (final path in entry.value) {
      loader.addFont(Future.value(ByteData.sublistView(File(path).readAsBytesSync())));
    }
    await loader.load();
  }
}

void main() {
  final content = loadContent();
  setUpAll(_loadFonts);

  for (final lang in Lang.values) {
    testWidgets('${lang.name}: 탭 다섯 개를 끝까지 내려도 글자가 넘치지 않아요', (tester) async {
      tester.view.physicalSize = const Size(360, 780);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.reset);
      tester.platformDispatcher.accessibilityFeaturesTestValue = FakeAccessibilityFeatures(disableAnimations: true);
      addTearDown(tester.platformDispatcher.clearAccessibilityFeaturesTestValue);
      await tester.pumpWidget(JejuApp(api: fakeApi(), content: content, speaker: SilentSpeaker(), skipIntro: true, ageStore: MemoryAgeStore('lower')));
      await tester.pumpAndSettle();

      // 오른쪽 위 언어 메뉴로 바꾸기
      if (lang != Lang.ko) {
        await tester.tap(find.byType(PopupMenuButton<Lang>));
        await tester.pumpAndSettle();
        await tester.tap(find.text(content.langLabels[lang]!).last);
        await tester.pumpAndSettle();
      }
      expect(tester.takeException(), isNull, reason: '${lang.name} 머리말');

      final tabs = find.descendant(of: find.byType(NavigationBar), matching: find.byType(NavigationDestination));
      for (var i = 0; i < 5; i++) {
        await tester.tap(tabs.at(i));
        await tester.pumpAndSettle();
        final scroll = find.byType(Scrollable).hitTestable().first;
        // 한 화면씩 끝까지 내리며, 새로 그려진 칸마다 넘침이 있었는지 봅니다
        for (var step = 0; step < 60; step++) {
          expect(tester.takeException(), isNull, reason: '${lang.name} 탭 ${i + 1}, ${step * 500}px 쯤');
          final before = tester.state<ScrollableState>(scroll).position.pixels;
          await tester.drag(scroll, const Offset(0, -500));
          await tester.pumpAndSettle();
          if (tester.state<ScrollableState>(scroll).position.pixels == before) break;
        }
        expect(tester.takeException(), isNull, reason: '${lang.name} 탭 ${i + 1} 끝');
      }
    });
  }
}
