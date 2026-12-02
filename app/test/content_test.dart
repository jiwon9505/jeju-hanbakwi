// 웹에서 옮겨 온 문구 · 그림 파일이 빠짐없이 들어 있는지 봅니다.
// (웹을 고치고 app/tool/export_web_content.mjs 를 다시 돌리지 않으면 여기서 걸립니다)
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/models/explorer_content.dart';
import 'package:jeju_hanbakwi/models/lang.dart';

import 'support.dart';

void main() {
  final c = loadContent();
  bool art(String name) => File('assets/explorer/art/$name.svg').existsSync();

  test('네 언어 모두 같은 화면 문구 이름을 가져요', () {
    for (final l in Lang.values) {
      expect(c.ui(l)['brand'], isNot('brand'), reason: '$l 의 brand 문구');
      expect(c.ui(l)['gameTitle'], isNot('gameTitle'), reason: '$l 의 gameTitle 문구');
      expect(c.langLabels[l], isNotEmpty);
    }
    expect(c.ui(Lang.en)['brand'], 'Little Explorers');
  });

  test('네 권역 해안 명소 22곳, 낱말 4개, 크루 4명', () {
    expect(c.regionOrder, [Region.east, Region.west, Region.south, Region.north]);
    expect(c.spots.values.fold<int>(0, (n, l) => n + l.length), 22);
    expect(c.words.map((w) => w.word), ['불턱', '테왁', '구쟁기', '물질']);
    expect(c.crewOrder, hasLength(4));
    for (final id in c.crewOrder) {
      expect(c.crew(Lang.ja, id).name, isNotEmpty);
      expect(c.crewSpeech[id], isNotNull);
    }
  });

  test('플로깅 함께하는 곳 세 곳, 도움 연락처 네 개 — 문구가 네 언어 모두 있어요', () {
    expect(c.ploggingLinks.map((l) => l.id), ['1365', 'jeju-plogging', 'savejejubada']);
    expect(c.ploggingLinks.every((l) => l.href.startsWith('https://')), isTrue);
    expect(c.contacts.map((x) => x.number), ['120', '1330', '119', '112']);
    expect(c.contacts.where((x) => x.urgent).map((x) => x.number), ['119', '112']);
    expect(c.contacts.first.tel, '064120'); // 제주 밖에서도 걸리는 번호
    expect(c.haenyeoImoLine, startsWith('눈으로만 봅서예'));
    for (final l in Lang.values) {
      final t = c.ui(l);
      for (final key in [
        ...c.ploggingLinks.expand((x) => [x.title, x.desc]),
        ...c.contacts.expand((x) => [x.name, x.desc]),
        'plogTitle', 'plogRule5', 'byeHello', 'contactNote', 'photoOwn',
      ]) {
        expect(t[key], isNot(key), reason: '$l 의 $key 문구');
      }
    }
  });

  test('명소마다 가까운 어린이 갈 곳이 있고, 그 장소 자료도 있어요', () {
    for (final list in c.spots.values) {
      for (final s in list) {
        final near = c.nearby[s.name.ko];
        expect(near, isNotNull, reason: s.name.ko);
        expect(c.kidPlaces[near!.id], isNotNull, reason: near.id);
      }
    }
  });

  test('화면이 쓰는 그림 파일이 모두 있어요', () {
    for (final id in c.crewOrder) {
      expect(art('crew_$id'), isTrue, reason: 'crew_$id');
    }
    for (final kind in c.beachItemText.keys) {
      expect(art('beach_$kind'), isTrue, reason: 'beach_$kind');
    }
    for (final id in c.haenyeoTools.keys) {
      expect(art('tool_$id'), isTrue, reason: 'tool_$id');
    }
    for (final w in c.words) {
      final shots = c.storyCaptions(w.video, Lang.ko).length;
      for (final l in Lang.values) {
        expect(c.storyCaptions(w.video, l), hasLength(shots), reason: '${w.video} $l 자막 수');
      }
      for (var i = 0; i < shots; i++) {
        expect(art('story_${w.video}_$i'), isTrue, reason: 'story_${w.video}_$i');
      }
    }
    for (final name in ['intro_boat', 'intro_kid', 'look_only', 'crab', 'sea_benthos', 'sea_fish', 'sea_seaweed']) {
      expect(art(name), isTrue, reason: name);
    }
  });

  test('그림에 앱이 모르는 CSS 변수가 남아 있지 않아요', () {
    for (final f in Directory('assets/explorer/art').listSync().whereType<File>()) {
      expect(f.readAsStringSync(), isNot(contains('var(--')), reason: f.path);
    }
  });

  test('서버가 알려 주는 해안 그림(/coast/C001.svg …)이 앱에도 있어요', () {
    final files = Directory('assets/coast').listSync().whereType<File>().where((f) => f.path.endsWith('.svg'));
    expect(files.length, greaterThanOrEqualTo(22));
  });

  test('바닷속 친구 이름: 웹의 번역 표가 들어와 있고, 금어기 이름은 뜻 먼저', () {
    // 147개 = 웹 sea-names.test.ts 가 확인한 배포 서버 이름 수(물고기 · 바닥 생물 · 해조류 · 금어기)
    expect(c.seaNameText.length, greaterThanOrEqualTo(147));
    expect(c.seaName('옥돔', Lang.en), 'Red tilefish');
    expect(c.seaName('미역', Lang.ko), '미역');
    expect(c.seaName('처음보는생물', Lang.ja), '처음보는생물'); // 표에 없으면 한국어 그대로
    expect(c.closedSeasonName('소라', '구쟁기', Lang.ko), '구쟁기(소라)');
    expect(c.closedSeasonName('소라', '구쟁기', Lang.en), 'Turban shell (gujaengi)');
    expect(c.closedSeasonName('전복', null, Lang.zh), '鮑魚');
  });

  test('하단 탭 그림 다섯 장이 있고, pubspec.yaml 에 assets/nav/ 가 적혀 있어요', () {
    for (final name in ['home', 'map', 'words', 'sea', 'promise']) {
      expect(File('assets/nav/$name.svg').existsSync(), isTrue, reason: name);
    }
    expect(File('pubspec.yaml').readAsStringSync(), contains('- assets/nav/'));
  });
}
