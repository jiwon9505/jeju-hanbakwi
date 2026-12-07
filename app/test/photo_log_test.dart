// 관찰 사진 기록: 순수 함수(logic/photo_log_logic.dart) — 웹 lib/photo-log.test.ts 와 같은 규칙,
// 사진 컨트롤러(가짜 카메라 · 메모리 저장소), 수첩 '관찰 사진' 화면.
import 'dart:convert';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:jeju_hanbakwi/controllers/age_controller.dart';
import 'package:jeju_hanbakwi/controllers/photo_controller.dart';
import 'package:jeju_hanbakwi/controllers/progress_controller.dart';
import 'package:jeju_hanbakwi/logic/photo_log_logic.dart';
import 'package:jeju_hanbakwi/logic/progress_logic.dart';
import 'package:jeju_hanbakwi/models/lang.dart';
import 'package:jeju_hanbakwi/speech.dart';

import 'support.dart';

const a = Stamp(spot: 's1', region: 'east', name: '성산');
const b = Stamp(spot: 's2', region: 'west', name: '협재');

/// 1×1 PNG — 화면에 그릴 수 있는 가장 작은 진짜 그림
final png = Uint8List.fromList(base64Decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='));

/// 가짜 카메라: 정해 둔 결과를 돌려주거나(null 이면 닫기), 던져요(권한 거절)
class FakePicker implements PhotoPicker {
  FakePicker(this.result, {this.fail = false});
  Uint8List? result;
  bool fail;
  bool? lastCamera;

  @override
  Future<Uint8List?> pick({required bool camera}) async {
    lastCamera = camera;
    if (fail) throw Exception('권한 거절');
    return result;
  }
}

/// 저장이 막힌 기기
class BrokenPhotoStore extends MemoryPhotoStore {
  @override
  Future<void> save(String missionId, Uint8List bytes) => throw Exception('막힘');
  @override
  Future<void> clear() => throw Exception('막힘');
}

void main() {
  group('fitSize — 긴 변 1024px 로 줄이기', () {
    test('가로 · 세로 사진은 긴 변을 1024 로, 비율 유지', () {
      expect(fitSize(4032, 3024), (width: 1024, height: 768));
      expect(fitSize(3000, 4000), (width: 768, height: 1024));
    });
    test('작은 사진은 키우지 않아요, 아주 길쭉해도 1px 아래로 안 내려가요', () {
      expect(fitSize(640, 480), (width: 640, height: 480));
      expect(fitSize(100000, 10), (width: 1024, height: 1));
    });
    test('크기가 0 이거나 이상하면 0×0', () {
      expect(fitSize(0, 100), (width: 0, height: 0));
      expect(fitSize(double.nan, 100), (width: 0, height: 0));
    });
  });

  group('attachPhoto / detachPhoto — 스탬프에 사진 붙이기', () {
    test('스탬프가 없으면 사진과 함께 스탬프도 찍혀요', () {
      final p = attachPhoto(Progress.empty, 'm1', a, 100);
      expect(p.stamps['m1'], const Stamp(spot: 's1', region: 'east', name: '성산', photo: 100));
      expect(Progress.empty.stamps, isEmpty);
    });
    test('이미 찍은 스탬프에는 시각만 더해요(명소 정보는 처음 것), 다시 찍으면 시각이 바뀜', () {
      var p = attachPhoto(stampMission(Progress.empty, 'm1', a), 'm1', const Stamp(spot: 's1', region: 'east', name: '다른 이름'), 5);
      expect(p.stamps['m1'], const Stamp(spot: 's1', region: 'east', name: '성산', photo: 5));
      p = attachPhoto(p, 'm1', a, 9);
      expect(p.stamps['m1']!.photo, 9);
    });
    test('사진을 떼도 스탬프는 남아 배지 계산이 그대로예요', () {
      final p = attachPhoto(stampMission(Progress.empty, 'm2', a), 'm1', a, 1);
      final q = detachPhoto(p, 'm1');
      expect(q.stamps['m1'], a);
      expect(q.stamps['m1']!.photo, isNull);
      expect(spotProgress(q), spotProgress(p));
    });
    test('사진이 없거나 스탬프가 없으면 같은 객체', () {
      final p = stampMission(Progress.empty, 'm1', a);
      expect(identical(detachPhoto(p, 'm1'), p), isTrue);
      expect(identical(detachPhoto(p, '없음'), p), isTrue);
    });
    test('모두 떼기: 사진만 떼고 스탬프 · 낱말은 남겨요', () {
      var p = const Progress(words: ['바당']);
      p = attachPhoto(p, 'm1', a, 1);
      p = attachPhoto(p, 'm2', b, 2);
      p = stampMission(p, 'm3', b);
      final q = detachAllPhotos(p);
      expect(photoEntries(q), isEmpty);
      expect(q.stamps.keys.toList()..sort(), ['m1', 'm2', 'm3']);
      expect(q.words, ['바당']);
      expect(identical(detachAllPhotos(q), q), isTrue);
    });
  });

  group('photoEntries · reconcilePhotos', () {
    test('사진이 붙은 스탬프만, 최근 것부터', () {
      var p = stampMission(Progress.empty, 'm0', a);
      p = attachPhoto(p, 'm1', a, 10);
      p = attachPhoto(p, 'm2', b, 30);
      p = attachPhoto(p, 'm3', a, 20);
      expect(photoEntries(p).map((e) => e.missionId), ['m2', 'm3', 'm1']);
      expect(photoEntries(p).first, (missionId: 'm2', spot: 's2', name: '협재', savedAt: 30));
      expect(photoEntries(Progress.empty), isEmpty);
    });
    test('기기에서 사라진 사진 · 수첩에 없는 사진을 찾아요', () {
      var p = attachPhoto(Progress.empty, 'm1', a, 1);
      p = attachPhoto(p, 'm2', b, 2);
      final r = reconcilePhotos(p, ['m2', 'm9']);
      expect(r.missing, ['m1']);
      expect(r.orphans, ['m9']);
      final ok = reconcilePhotos(p, ['m1', 'm2']);
      expect(ok.missing, isEmpty);
      expect(ok.orphans, isEmpty);
    });
    test('파일 이름은 안전한 글자만', () {
      expect(photoFileName('C004-upper-1'), 'C004-upper-1.jpg');
      expect(photoFileName('../a/b c'), '___a_b_c.jpg');
    });
  });

  group('저장 모양 — 웹과 같은 JSON', () {
    test('photo 시각을 저장하고 다시 읽어요(웹이 저장한 모양도)', () {
      final p = attachPhoto(Progress.empty, 'm1', a, 123);
      expect(Progress.decode(p.encode()).stamps['m1'], p.stamps['m1']);
      expect(p.encode(), contains('"photo":123'));
      final web = Progress.decode('{"stamps":{"m1":{"spot":"s1","region":"east","name":"성산","photo":1796607943406}}}');
      expect(web.stamps['m1']!.photo, 1796607943406);
    });
    test('사진 없는 스탬프는 photo 칸을 쓰지 않고, 깨진 photo 값은 버려요', () {
      expect(stampMission(Progress.empty, 'm1', a).encode(), isNot(contains('photo')));
      final p = Progress.decode('{"stamps":{"m1":{"spot":"s1","region":"east","name":"성산","photo":"어제"}}}');
      expect(p.stamps['m1'], a);
    });
  });

  test('네 언어 모두 같은 칸, 두 안내 · 수 글', () {
    final keys = photoText[Lang.ko]!.keys.toSet();
    for (final l in Lang.values) {
      expect(photoText[l]!.keys.toSet(), keys, reason: l.name);
    }
    expect(photoText[Lang.ko]!['noFace'], '얼굴이 나오지 않게 찍어요');
    expect(photoText[Lang.ko]!['deviceOnly'], '사진은 이 기기에만 저장돼요 (서버로 보내지 않아요)');
    expect(photoCountText(Lang.ko, 3), '사진 3장');
    expect(photoCountText(Lang.en, 1), '1 photo');
    expect(removeAllAskText(Lang.ko, 2), startsWith('사진 2장을 모두'));
  });

  group('PhotoController — 받아오기 → 기기 저장 → 스탬프', () {
    (PhotoController, ProgressController, MemoryProgressStore) make(PhotoPicker picker, [PhotoStore? store]) {
      final ps = MemoryProgressStore();
      final progress = ProgressController(ps);
      return (PhotoController(store ?? MemoryPhotoStore(), picker, progress, now: () => 42), progress, ps);
    }

    test('찍으면 저장소에 넣고 스탬프에 시각, 수첩도 저장돼요', () async {
      final store = MemoryPhotoStore();
      final picker = FakePicker(png);
      final (c, progress, ps) = make(picker, store);
      expect(await c.take('m1', a, camera: true), TakeResult.ok);
      expect(picker.lastCamera, isTrue);
      expect(store.files['m1'], png);
      expect(progress.progress.stamps['m1']!.photo, 42);
      expect(Progress.decode(ps.value).stamps['m1']!.photo, 42);
    });
    test('닫으면 그대로, 권한 거절 · 저장 막힘은 오류(스탬프 안 남음)', () async {
      var (c, progress, _) = make(FakePicker(null));
      expect(await c.take('m1', a, camera: false), TakeResult.cancelled);
      expect(progress.progress.stamps, isEmpty);
      (c, progress, _) = make(FakePicker(png, fail: true));
      expect(await c.take('m1', a, camera: true), TakeResult.error);
      (c, progress, _) = make(FakePicker(png), BrokenPhotoStore());
      expect(await c.take('m1', a, camera: true), TakeResult.error);
      expect(progress.progress.stamps, isEmpty);
      expect(await c.removeAll(), isFalse);
    });
    test('한 장 · 모두 지우기: 파일과 표시를 떼고 스탬프는 남겨요', () async {
      final store = MemoryPhotoStore();
      final (c, progress, _) = make(FakePicker(png), store);
      await c.take('m1', a, camera: true);
      await c.take('m2', b, camera: true);
      expect(await c.remove('m1'), isTrue);
      expect(store.files.keys, ['m2']);
      expect(progress.progress.stamps['m1']!.photo, isNull);
      expect(await c.removeAll(), isTrue);
      expect(store.files, isEmpty);
      expect(photoEntries(progress.progress), isEmpty);
      expect(progress.progress.stamps.length, 2);
    });
    test('맞춰 보기: 사라진 사진 표시를 떼고, 수첩에 없는 파일은 지워요', () async {
      final store = MemoryPhotoStore()..files['고아'] = png;
      final (c, progress, _) = make(FakePicker(png), store);
      progress.apply((p) => attachPhoto(p, 'm1', a, 1));
      await c.reconcile();
      expect(store.files, isEmpty);
      expect(progress.progress.stamps['m1']!.photo, isNull);
    });
  });

  group('화면 — 수첩 관찰 사진', () {
    final content = loadContent();

    Future<(MemoryProgressStore, MemoryPhotoStore)> open(WidgetTester tester, Progress saved, Map<String, Uint8List> files) async {
      tester.view.physicalSize = const Size(390, 844);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.reset);
      tester.platformDispatcher.accessibilityFeaturesTestValue = FakeAccessibilityFeatures(disableAnimations: true);
      addTearDown(tester.platformDispatcher.clearAccessibilityFeaturesTestValue);
      final store = MemoryProgressStore(saved.encode());
      final photos = MemoryPhotoStore()..files.addAll(files);
      await tester.pumpWidget(JejuApp(
        api: fakeApi(),
        content: content,
        speaker: SilentSpeaker(),
        skipIntro: true,
        ageStore: MemoryAgeStore('upper'),
        progressStore: store,
        photoStore: photos,
        photoPicker: FakePicker(png),
      ));
      await tester.pumpAndSettle();
      await tester.tap(find.text('탐험 수첩'));
      await tester.pumpAndSettle();
      return (store, photos);
    }

    Future<void> tapText(WidgetTester tester, String text) async {
      final f = find.text(text).first;
      await tester.ensureVisible(f);
      await tester.pumpAndSettle();
      await tester.tap(f);
      await tester.pumpAndSettle();
    }

    testWidgets('사진이 없으면 빈 글과 두 안내', (tester) async {
      await open(tester, stampMission(Progress.empty, 'm1', a), {});
      final empty = find.textContaining('아직 사진이 없어요');
      await tester.scrollUntilVisible(empty, 300, scrollable: find.byType(Scrollable).hitTestable().first);
      expect(empty, findsOneWidget);
      expect(find.text('🙈 얼굴이 나오지 않게 찍어요'), findsOneWidget);
      expect(find.text('사진은 이 기기에만 저장돼요 (서버로 보내지 않아요)'), findsOneWidget);
      expect(find.text('사진 0장'), findsOneWidget);
    });

    testWidgets('사진 2장 → 한 장 지우기(묻고) → 모두 지우기(묻고), 스탬프는 남음', (tester) async {
      var saved = attachPhoto(Progress.empty, 'm1', a, 1);
      saved = attachPhoto(saved, 'm2', b, 2);
      final (store, photos) = await open(tester, saved, {'m1': png, 'm2': png});
      expect(find.text('사진 2장'), findsOneWidget);
      expect(find.byType(Image), findsNWidgets(2));

      await tapText(tester, '사진 지우기');
      expect(find.text('이 사진을 지울까요? 스탬프는 남아요.'), findsOneWidget);
      await tapText(tester, '아니요');
      expect(photos.files.length, 2);
      await tapText(tester, '사진 지우기');
      await tapText(tester, '네, 지울게요');
      expect(photos.files.keys, ['m1']); // 최근 것(협재, m2)이 맨 앞이라 그것부터
      expect(find.text('사진 1장'), findsOneWidget);

      await tapText(tester, '사진 모두 지우기');
      expect(find.textContaining('사진 1장을 모두 지울까요?'), findsOneWidget);
      await tapText(tester, '네, 지울게요');
      expect(photos.files, isEmpty);
      final p = Progress.decode(store.value);
      expect(photoEntries(p), isEmpty);
      expect(p.stamps.length, 2);
      expect(find.textContaining('아직 사진이 없어요'), findsOneWidget);
    });

    testWidgets('기기에서 사라진 사진은 수첩을 열 때 표시가 떨어져요', (tester) async {
      final (store, _) = await open(tester, attachPhoto(Progress.empty, 'm1', a, 1), {});
      await tester.pumpAndSettle();
      expect(photoEntries(Progress.decode(store.value)), isEmpty);
      expect(find.text('사진 0장'), findsOneWidget);
    });
  });
}
