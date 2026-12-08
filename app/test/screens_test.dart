// 화면 시험: 시작 화면 → 탭 다섯 개, 언어 바꾸기, 서버가 꺼졌을 때, 퀴즈 · 게임 · 영상 누르기.
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:jeju_hanbakwi/app_scope.dart';
import 'package:jeju_hanbakwi/controllers/age_controller.dart';
import 'package:jeju_hanbakwi/logic/explorer_logic.dart';
import 'package:jeju_hanbakwi/models/explorer_content.dart';
import 'package:jeju_hanbakwi/models/lang.dart';
import 'package:jeju_hanbakwi/speech.dart';
import 'package:jeju_hanbakwi/widgets/badang_planner.dart';
import 'package:jeju_hanbakwi/widgets/guardian_sheet.dart';

import 'support.dart';

void main() {
  final content = loadContent();

  Future<SilentSpeaker> open(WidgetTester tester, {bool down = false, bool skipIntro = true}) async {
    // 휴대폰 크기(390 × 844)로 그립니다
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    // 꾸밈 움직임(배 · 꽃게)이 끝없이 돌면 화면이 '다 그려짐'을 기다리지 못해서, 움직임을 끈 기기처럼 시험합니다.
    tester.platformDispatcher.accessibilityFeaturesTestValue = FakeAccessibilityFeatures(disableAnimations: true);
    addTearDown(tester.platformDispatcher.clearAccessibilityFeaturesTestValue);
    final speaker = SilentSpeaker();
    // 나이대는 이미 고른 것으로(처음 한 번 뜨는 창은 mission_test.dart 에서 따로 봐요)
    await tester.pumpWidget(JejuApp(api: fakeApi(down: down), content: content, speaker: speaker, skipIntro: skipIntro, ageStore: MemoryAgeStore('lower')));
    await tester.pumpAndSettle();
    return speaker;
  }

  Future<void> goTab(WidgetTester tester, String label) async {
    await tester.tap(find.descendant(of: find.byType(NavigationBar), matching: find.text(label)));
    await tester.pumpAndSettle();
  }

  Future<void> scrollTo(WidgetTester tester, Finder f) async {
    await tester.scrollUntilVisible(f, 300, scrollable: find.byType(Scrollable).hitTestable().first);
    await tester.pumpAndSettle();
  }

  testWidgets('시작 화면에서 탐험 시작을 누르면 바당이가 말하고 탭 화면이 나와요', (tester) async {
    final speaker = await open(tester, skipIntro: false);
    // 인사는 세 줄로 나뉘고, 한국어 낱말은 가운데서 쪼개지지 않아요
    expect(find.text(keepWords('혼저 옵서예!\n나는 꼬마 탐험대원 바당이야.\n같이 제주 바다 탐험 갈래?')), findsOneWidget);
    await scrollTo(tester, find.text('탐험 시작'));
    await tester.tap(find.text('탐험 시작'));
    await tester.pumpAndSettle();
    // 한국어 화면은 녹음(go.mp3)을 먼저 틀고, 못 틀면(테스트 기본) 기기 음성으로 같은 말
    expect(speaker.clips, ['voice/badang/go.mp3']);
    expect(speaker.spoken, ['좋아, 날 따라와! 제주 바다로 출발!']);
    expect(find.byType(NavigationBar), findsOneWidget);
    expect(find.text('함께 갈 꼬마 탐험대 크루'), findsOneWidget);
  });

  testWidgets('탐험 시작을 누르면 출항 전환(바다 · 배 · 안내 문구)이 2.6초 나온 뒤 탭 화면으로 넘어가요', (tester) async {
    await open(tester, skipIntro: false);
    await scrollTo(tester, find.text('탐험 시작'));
    // 시험 도우미는 움직임을 꺼 두므로, 여기서만 움직임을 켜서 출항 전환을 거치게 합니다.
    tester.platformDispatcher.accessibilityFeaturesTestValue = FakeAccessibilityFeatures();
    await tester.pump();
    await tester.tap(find.text('탐험 시작'));
    await tester.pump(const Duration(milliseconds: 900));
    expect(find.text('제주 바다로 출항합니다...'), findsOneWidget);
    expect(find.byType(NavigationBar), findsNothing); // 아직 전환 중
    // 전환은 첫 그림 순간부터 2.6초 — 끝나면 탭 화면으로 바뀌고, 겹쳐 사라지는 시간(0.45초)이 더 필요해요
    await tester.pump(const Duration(milliseconds: 2000));
    await tester.pump(const Duration(milliseconds: 800));
    await tester.pump(const Duration(milliseconds: 600));
    expect(find.byType(NavigationBar), findsOneWidget);
    expect(find.text('제주 바다로 출항합니다...'), findsNothing);
  });

  testWidgets('시작 화면에서 언어를 고르면 탭 화면도 그 언어로 나와요', (tester) async {
    final speaker = await open(tester, skipIntro: false);
    await tester.tap(find.text('EN'));
    await tester.pumpAndSettle();
    expect(find.text('Little Explorers'), findsOneWidget);
    await scrollTo(tester, find.text('Start exploring'));
    await tester.tap(find.text('Start exploring'));
    await tester.pumpAndSettle();
    expect(speaker.clips, isEmpty); // 바당이 인사 녹음은 한국어뿐 — 영어는 기기 음성
    expect(find.text('Coast Map'), findsWidgets); // 하단 탭
  });

  testWidgets('홈: 크루를 누르면 "나는 ○○야!" 하고 인사해요', (tester) async {
    final speaker = await open(tester);
    await scrollTo(tester, find.text('테왁이'));
    await tester.tap(find.text('테왁이'));
    await tester.pumpAndSettle();
    expect(speaker.spoken.last, '나는 테왁이야! 혼저 옵서예!');
    // 크루도 꼬마 탐험대 — 남자 어린이 목소리(높이는 웹의 캐릭터 값 그대로)
    expect(speaker.voices.last.gender, VoiceGender.male);
    expect(speaker.voices.last.pitch, content.crewSpeech['tewagi']!.voice.pitch);
  });

  testWidgets('홈: 구쟁이 카드 글과 인사 소리가 같은 순서("나는 구쟁이야!" 먼저)', (tester) async {
    final speaker = await open(tester);
    // 카드 글은 기호 '○△', 읽어 주는 소리는 '동그라미 세모'(기호는 음성이 못 읽어서)
    const line = '나는 구쟁이야! 동그라미 세모는, 바당!';
    final card = find.text(keepWords('“나는 구쟁이야! ○△는, 바당!”'));
    await scrollTo(tester, card);
    await tester.tap(card);
    await tester.pumpAndSettle();
    expect(speaker.spoken.last, line);
    expect(speaker.clips.last, 'voice/crew/gujaengi.wav');
  });

  testWidgets('해안 지도: 명소를 고르면 서버 그림과 출처가, 그림이 없으면 안내가 보여요', (tester) async {
    await open(tester);
    await goTab(tester, '해안 지도');
    // 동쪽 첫 명소(월정리해변)는 가짜 서버에 그림이 없어요
    expect(find.text('월정리해변'), findsWidgets);
    expect(find.textContaining('아직 저작권 없는 사진을 찾지 못했어요'), findsOneWidget);
    // 목록에서 우도를 고르면 AI 실사화 이미지(근사)와 출처 — 웹처럼 22곳 모두 AI 이미지가 있어요
    final udoRow = find.text('우도').last;
    await scrollTo(tester, udoRow);
    await tester.tap(udoRow);
    await tester.pumpAndSettle();
    await tester.drag(find.byType(Scrollable).hitTestable().first, const Offset(0, 3000));
    await tester.pumpAndSettle();
    await scrollTo(tester, find.textContaining('출처: AI 생성'));
    expect(find.text('AI 실사화 이미지(근사)'), findsWidgets);
    expect(find.text('테왁 미션'), findsOneWidget);
    // 권역을 바꾸면 그 권역 첫 명소부터
    await tester.drag(find.byType(Scrollable).hitTestable().first, const Offset(0, 3000));
    await tester.pumpAndSettle();
    await tester.tap(find.text('서쪽'));
    await tester.pumpAndSettle();
    expect(find.text('서쪽 해안 명소 8곳'), findsOneWidget);
  });

  testWidgets('바다 낱말: 🔊 을 누르면 낱말을 읽고, 영상 보기를 누르면 자막이 나와요', (tester) async {
    final speaker = await open(tester);
    await goTab(tester, '바다 낱말');
    await tester.tap(find.bySemanticsLabel('불턱 — 소리 내어 듣기'));
    await tester.pumpAndSettle();
    expect(speaker.clips.last, 'voice/badang/word-bulteok.mp3');
    expect(speaker.spoken.last, '불턱');
    await scrollTo(tester, find.text('해녀 삼춘 영상 보기'));
    await tester.tap(find.text('해녀 삼춘 영상 보기'));
    await tester.pump(const Duration(milliseconds: 500));
    // 불턱은 AI 실사 영상 — 아래에 AI 영상 · 제주어 대사 · 사용 제한 안내 세 줄
    expect(find.text(content.ui(Lang.ko)['videoAi']), findsOneWidget);
    expect(find.text(content.ui(Lang.ko)['videoJejueo']), findsOneWidget);
    await scrollTo(tester, find.text('영상 닫기'));
    await tester.tap(find.text('영상 닫기'));
    await tester.pumpAndSettle();
    expect(find.text('해녀 삼춘 영상 보기'), findsOneWidget);
  });

  testWidgets('바닷속 친구: 계절 카드와 금어기 퀴즈를 풀 수 있어요', (tester) async {
    await open(tester);
    await goTab(tester, '바닷속 친구');
    await scrollTo(tester, find.text('한눈에 보기'));
    expect(find.text('한눈에 보기'), findsOneWidget);
    await scrollTo(tester, find.text('조사가 적어요'));
    expect(find.text('조사가 적어요'), findsOneWidget); // 겨울은 조사 3번
    await scrollTo(tester, find.textContaining('6월 1일 ~ 8월 31일'));
    await tester.tap(find.textContaining('6월 1일 ~ 8월 31일').first);
    await tester.pumpAndSettle();
    await scrollTo(tester, find.textContaining('딩동댕'));
    expect(find.textContaining('딩동댕! 맞았어요'), findsOneWidget);
    expect(find.textContaining('추자도'), findsOneWidget);
  });

  testWidgets('바닷속 친구: 영어로 바꾸면 생물 · 금어기 이름도 영어로', (tester) async {
    await open(tester, skipIntro: false);
    await tester.tap(find.text('EN'));
    await tester.pumpAndSettle();
    await scrollTo(tester, find.text('Start exploring'));
    await tester.tap(find.text('Start exploring'));
    await tester.pumpAndSettle();
    await goTab(tester, 'Sea friends');
    // 서버(가짜)는 한국어 이름 '보라성게' · '소라' 를 줍니다
    await scrollTo(tester, find.text('Purple sea urchin').first);
    expect(find.text('🧺 Turban shell'), findsWidgets);
    expect(find.text('보라성게'), findsNothing);
    await scrollTo(tester, find.textContaining('Turban shell (gujaengi)').first);
    expect(find.textContaining('Turban shell (gujaengi)'), findsWidgets);
  });

  testWidgets('약속 · 안내: 웹 순서대로 게임 → 플로깅 → 지킬 것 · 공식 링크 → 마무리', (tester) async {
    final speaker = await open(tester);
    await goTab(tester, '약속 · 안내');
    // 맨 위는 쓰레기 줍기 게임(핵심 구성 4)
    expect(find.text('핵심 구성 4'), findsOneWidget);
    final friend = find.byWidgetPredicate(
        (w) => w is Semantics && (w.properties.label?.endsWith('바다 친구(건드리지 않아요)') ?? false));
    await scrollTo(tester, friend.first);
    await tester.tap(friend.first);
    await tester.pumpAndSettle();
    expect(find.text('앗, 바다 친구예요! 그대로 두어요'), findsOneWidget);

    // 게임 아래 플로깅 안내: 모래 해변 · 함께하는 곳 세 곳 · 안전 약속
    await scrollTo(tester, find.textContaining('어린이 플로깅'));
    await scrollTo(tester, find.text('세이브제주바다'));
    await scrollTo(tester, find.textContaining('주운 쓰레기는 나눠서'));
    // 플로깅 칸 뒤 되살림 그림은 '그림 예시'라고 밝혀요(웹 plogUpcycle)
    await scrollTo(tester, find.textContaining('그림 예시'));

    // 그다음 지킬 것(핵심 구성 5): 해녀 이모의 제주어 구름 말풍선과 공식 링크
    await scrollTo(tester, find.text('바다에서 피할 것'));
    expect(find.text('핵심 구성 5'), findsOneWidget);
    await scrollTo(tester, find.text(bubbleText(content.haenyeoImoLine)));
    // 해녀 이모 말풍선 🔊 → 해녀 할머니 목소리(여자 음성 · 낮고 느리게)로 제주어 그대로
    await tester.tap(find.byTooltip('소리 내어 듣기'));
    expect(speaker.spoken.last, content.haenyeoImoLine);
    expect(speaker.voices.last.gender, VoiceGender.female);
    expect(speaker.voices.last.pitch, lessThan(1));
    // 마을어장 카드는 웹처럼 safeFarm 설명(없는 열쇠 'r2d' 가 그대로 보이면 안 돼요)
    await scrollTo(tester, find.text(content.ui(Lang.ko)['safeFarm']));
    expect(find.text('r2d'), findsNothing);
    await scrollTo(tester, find.text('기상청 바다날씨'));

    // 맨 끝 마무리: 바당이 손하트 인사 듣기, 연락처(여행 정리는 웹에서 빠짐)
    expect(find.textContaining('여행 정리'), findsNothing);
    await scrollTo(tester, find.byTooltip('바당이 말 듣기'));
    await tester.tap(find.byTooltip('바당이 말 듣기'));
    expect(speaker.spoken.last, contains('제주 바당에서 또 보게')); // 마무리 인사는 제주어
    expect(speaker.clips, isNot(contains('voice/badang/bye.mp3'))); // 옛 표준어 녹음은 틀지 않아요
    expect(speaker.voices.last.gender, VoiceGender.male); // 바당이는 남자 어린이 목소리
    // 웹 바닥글과 같은 AI 이미지 · 영상 안내 칸
    await scrollTo(tester, find.text('AI 실사화 이미지 · 영상'));
    expect(find.text(content.ui(Lang.ko)['videoAi']), findsOneWidget);
    await scrollTo(tester, find.text('119'));
    expect(find.text('112'), findsOneWidget);

    // 위로 올라가 플로깅의 '해안 지도에서 위치 보기'를 누르면 해안 지도 탭으로
    final mapLink = find.text('해안 지도에서 위치 보기 ›');
    await tester.scrollUntilVisible(mapLink, -300, scrollable: find.byType(Scrollable).hitTestable().first);
    await tester.pumpAndSettle();
    await tester.tap(mapLink);
    await tester.pumpAndSettle();
    expect(find.text('핵심 구성 1'), findsOneWidget);
  });

  testWidgets('약속 · 안내 마무리: 바당이의 허니팁 — 갈래를 고르면 메뉴 · 식당, 🎁 는 어린이 혜택', (tester) async {
    await open(tester);
    await goTab(tester, '약속 · 안내');
    final t = content.ui(Lang.ko);
    await scrollTo(tester, find.text(t['foodHoney']));
    // 처음엔 첫 갈래(죽): 전복죽과 그 식당
    await scrollTo(tester, find.text('전복죽'));
    await scrollTo(tester, find.text('안녕전복'));
    // 국 · 탕 을 고르면 갈치국이 나오고 전복죽은 사라져요
    await scrollTo(tester, find.text('국 · 탕'));
    await tester.tap(find.text('국 · 탕'));
    await tester.pumpAndSettle();
    expect(find.text('전복죽'), findsNothing);
    await scrollTo(tester, find.text('갈치국'));
    // 🎁 어린이 혜택: 식당 · 호텔 뷔페 두 묶음
    await scrollTo(tester, find.text(t['foodBenefit']).first);
    await tester.tap(find.text(t['foodBenefit']).first);
    await tester.pumpAndSettle();
    await scrollTo(tester, find.textContaining(t['foodGroupBuffet']));
    expect(find.text('제주신라호텔 더 파크뷰'), findsOneWidget);
  });

  testWidgets('떠 있는 허니-팁! 단추: 홈에서 누르면 약속 · 안내의 허니팁 칸으로, 칸이 보이면 단추는 숨어요', (tester) async {
    await open(tester);
    final t = content.ui(Lang.ko);
    final fab = find.bySemanticsLabel(t['foodFab']);
    expect(fab, findsOneWidget);
    await tester.tap(fab);
    await tester.pumpAndSettle();
    expect(find.text('핵심 구성 4').hitTestable(), findsNothing); // 게임(탭 맨 위)이 아니라 허니팁까지 내려와 있어요
    expect(find.text(t['foodHoney']).hitTestable(), findsOneWidget);
    expect(fab, findsNothing);
    // 다른 탭으로 가면 단추가 다시 보여요
    await goTab(tester, '바다 낱말');
    expect(fab, findsOneWidget);
  });

  testWidgets('서버가 꺼져 있어도 화면이 죽지 않고 안내를 보여요', (tester) async {
    await open(tester, down: true);
    await goTab(tester, '바닷속 친구');
    await scrollTo(tester, find.textContaining('서버에 연결하지 못해 조사 자료를 못 불러왔어요'));
    expect(find.textContaining('서버에 연결하지 못해 조사 자료를 못 불러왔어요'), findsOneWidget);
    await scrollTo(tester, find.textContaining('퀴즈를 못 불러왔어요'));
    expect(find.textContaining('퀴즈를 못 불러왔어요'), findsOneWidget);
    await goTab(tester, '해안 지도');
    // 바다 신호등: 안전하다고 넘겨짚지 않고 '정보 없음'과 공식 링크
    expect(find.text('정보 없음'), findsOneWidget);
    expect(find.textContaining('출발 전에 공식 안내를 꼭 확인해요'), findsOneWidget);
    expect(find.textContaining('바다누리 물때'), findsOneWidget);
    await scrollTo(tester, find.textContaining('사진을 못 불러왔어요'));
    expect(find.textContaining('사진을 못 불러왔어요'), findsOneWidget);
  });

  testWidgets('보호자 단추: 네 권역 신호등 · 안전수칙 · 긴급 전화 · 공식 링크, 서버가 꺼지면 넷 다 정보 없음', (tester) async {
    await open(tester);
    await tester.tap(find.byType(GuardianButton)); // 휴대폰 폭에서는 그림만 보이는 단추
    await tester.pumpAndSettle();
    expect(find.text('보호자 한눈 보기'), findsOneWidget);
    expect(find.text('주의'), findsOneWidget); // 동쪽(가짜 서버)
    expect(find.text('정보 없음 — 공식 안내 확인'), findsNWidgets(2)); // 가짜 서버에 없는 남 · 북
    await tester.scrollUntilVisible(find.text('1330'), 200, scrollable: find.byType(Scrollable).last);
    expect(find.text('119'), findsOneWidget);
    expect(find.text('112'), findsOneWidget);
    await tester.tap(find.byTooltip('닫기'));
    await tester.pumpAndSettle();
    expect(find.text('보호자 한눈 보기'), findsNothing);
  });

  testWidgets('보호자 창: 서버가 꺼지면 네 권역 모두 정보 없음', (tester) async {
    await open(tester, down: true);
    await tester.tap(find.byType(GuardianButton)); // 휴대폰 폭에서는 그림만 보이는 단추
    await tester.pumpAndSettle();
    expect(find.text('정보 없음 — 공식 안내 확인'), findsNWidgets(4));
  });

  testWidgets('해안 지도: 권역마다 오늘의 바다 신호등 — 동쪽 주의, 서쪽은 "안전"이 아니라 "주의해서 가능"', (tester) async {
    await open(tester);
    await goTab(tester, '해안 지도');
    expect(find.text('주의'), findsOneWidget);
    expect(find.textContaining('파도 높음 · 비 올 수 있음'), findsOneWidget);
    expect(find.textContaining('파도 1.5m · 바람 7.2m/s · 비 올 확률 100% · 09:32 기준'), findsOneWidget);
    await tester.tap(find.text(content.regionText(Region.west, Lang.ko, 0)).first);
    await tester.pumpAndSettle();
    expect(find.text('주의해서 가능'), findsOneWidget);
    expect(find.textContaining('안전'), findsNothing);
  });

  group('바당이 플래너', () {
    final p = content.planText(Lang.ko);

    Future<void> openPlanner(WidgetTester tester) async {
      await tester.tap(find.text(p['bubble']));
      await tester.pumpAndSettle();
      expect(find.text(p['title']), findsOneWidget);
    }

    Future<void> sheetScrollTo(WidgetTester tester, Finder f) async {
      final sheet = find.descendant(of: find.byType(BadangPlannerSheet), matching: find.byType(Scrollable)).first;
      await tester.scrollUntilVisible(f, 200, scrollable: sheet);
      await tester.pumpAndSettle();
    }

    testWidgets('글 · 일수 · 나이대를 고르면 날마다 일정 · 가까운 어린이 갈 곳 · 안전 문구 · 공식 링크', (tester) async {
      await open(tester);
      await openPlanner(tester);
      await tester.enterText(find.byType(TextField), '협재에서 모래놀이');
      await tester.tap(find.text('3일'));
      // 나이대 칩은 머리말 나이대와 같은 것(0~3세 없음). 유아를 고르면 머리말 나이대도 유아로 바뀌어요
      expect(find.textContaining('0~3'), findsNothing);
      await tester.tap(find.text('유아 (4~6세)'));
      await tester.pumpAndSettle();
      await sheetScrollTo(tester, find.text(p['go']));
      await tester.tap(find.text(p['go']));
      await tester.pumpAndSettle();
      // 내가 한 말 · 바당이의 답(글에 운항 질문 → 공식 링크 안내가 일정보다 먼저)
      expect(find.text('협재에서 모래놀이'), findsOneWidget);
      expect(find.textContaining(p.companion('preschool')), findsOneWidget);
      final age = AppScope.of(tester.element(find.byType(BadangPlannerSheet))).data.age.age;
      expect(age, 'preschool');
      expect(find.textContaining(p.note('ask_official')), findsOneWidget);
      // 오전 → 점심(허니팁 식당) → 이동 어림 + 길찾기 → 오후 → 비 오는 날 코스(P2-2)
      await sheetScrollTo(tester, find.textContaining('애월연어 · 초밥'));
      expect(find.textContaining('애월연어 · 초밥 · ${p['lunchTown']}'), findsOneWidget);
      expect(find.text('🍽️ ${p['lunchTitle']}'), findsOneWidget);
      await sheetScrollTo(tester, find.text('→ 🚗 약 20분 (어림)'));
      expect(find.text(p['directions']), findsOneWidget);
      await sheetScrollTo(tester, find.textContaining('오설록 티뮤지엄'));
      expect(find.textContaining('오설록 티뮤지엄 · 약 20분 (어림)'), findsOneWidget);
      expect(find.text(p['rainyTitle']), findsNWidgets(2));
      await sheetScrollTo(tester, find.textContaining('아쿠아플라넷 제주'));
      expect(find.textContaining('1.8km · ${p['indoor']}'), findsOneWidget);
      expect(find.text('🧒 ${p['nearby']}'), findsOneWidget); // nearby 없는 둘째 날은 제목도 없어요
      await sheetScrollTo(tester, find.textContaining(p['empty']));
      await sheetScrollTo(tester, find.text(p['rainyNone'])); // 둘째 날: 가까운 실내 없음
      await sheetScrollTo(tester, find.textContaining(p.note('rest')));
      await sheetScrollTo(tester, find.textContaining(p['safeHealth']));
      await sheetScrollTo(tester, find.text(p['linkTide']));
      for (final k in ['linkFerry', 'linkSea', 'linkVisit', 'linkTide']) {
        expect(find.text(p[k]), findsOneWidget);
      }
      await sheetScrollTo(tester, find.text(p['again']));
      await tester.tap(find.text(p['again']));
      await tester.pumpAndSettle();
      expect(find.byType(TextField), findsOneWidget);
    });

    testWidgets('점심 안내를 누르면 대화창을 닫고 약속 · 안내 탭의 허니팁 칸으로 가요(웹과 같음)', (tester) async {
      await open(tester);
      await openPlanner(tester);
      await sheetScrollTo(tester, find.text(p['go']));
      await tester.tap(find.text(p['go']));
      await tester.pumpAndSettle();
      final link = find.text('${p['lunch']} →').first;
      await sheetScrollTo(tester, link);
      await tester.tap(link);
      await tester.pumpAndSettle();
      expect(find.byType(BadangPlannerSheet), findsNothing);
      expect(find.text(content.ui(Lang.ko)['foodHoney']).hitTestable(), findsOneWidget);
    });

    testWidgets('서버가 꺼져 있으면 안내와 다시 해 보기', (tester) async {
      await open(tester, down: true);
      await openPlanner(tester);
      await sheetScrollTo(tester, find.text(p['go']));
      await tester.tap(find.text(p['go']));
      await tester.pumpAndSettle();
      await sheetScrollTo(tester, find.text(p['retry']));
      expect(find.text('⚠️ ${p['error']}'), findsOneWidget);
    });
  });
}
