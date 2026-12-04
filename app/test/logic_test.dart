// 웹 lib/*.test.ts 와 같은 규칙을 Dart 로 옮긴 계산들의 시험. 웹과 같은 답이 나와야 합니다.
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/logic/beach_game.dart';
import 'package:jeju_hanbakwi/logic/closed_season_logic.dart';
import 'package:jeju_hanbakwi/logic/explorer_logic.dart';
import 'package:jeju_hanbakwi/logic/sea_life_logic.dart';
import 'package:jeju_hanbakwi/logic/story_timeline.dart';
import 'package:jeju_hanbakwi/logic/voice_clip.dart';
import 'package:jeju_hanbakwi/models/explorer_content.dart';
import 'package:jeju_hanbakwi/models/lang.dart';
import 'package:jeju_hanbakwi/models/server_data.dart';
import 'package:jeju_hanbakwi/speech.dart';

import 'support.dart';

void main() {
  final c = loadContent();

  group('플로깅 · 사진 출처', () {
    test('모래 해변만 권역 순서대로', () {
      final b = beachSpots(c);
      expect(b, isNotEmpty);
      expect(b.every((x) => x.spot.kind == 'beach'), isTrue);
      final order = b.map((x) => c.regionOrder.indexOf(x.region)).toList();
      expect(order, [...order]..sort());
    });
    test('직접 그린 그림은 고른 언어로, 다른 사진은 저작자 이름 그대로', () {
      const own = (url: '/coast/C010.svg', credit: '꼬마 탐험대', license: 'CC0', sourceUrl: '/coast/C010.svg');
      const other = (url: 'https://x/a.jpg', credit: 'Kim', license: 'CC BY-SA 4.0', sourceUrl: 'https://x');
      expect(photoCredit(own, c.ui(Lang.ko)), '사진: 직접 그린 그림 · CC0');
      expect(photoCredit(own, c.ui(Lang.en)), contains('our own drawing'));
      expect(photoCredit(other, c.ui(Lang.en)), contains('Kim · CC BY-SA 4.0'));
    });
  });

  group('해안 지도 계산', () {
    test('고른 번호는 목록 안으로, 빈 목록이면 0', () {
      expect(clampIndex(9, 4), 3);
      expect(clampIndex(-1, 4), 0);
      expect(clampIndex(3, 0), 0);
    });
    test('언어마다 다른 목록 제목', () {
      expect(spotListTitle(c, Region.west, 7, Lang.ko), '서쪽 해안 명소 7곳');
      expect(spotListTitle(c, Region.west, 7, Lang.en), 'West coast · 7 spots');
      expect(spotListTitle(c, Region.west, 7, Lang.zh), '西海岸・7處');
    });
    test('미션 이름은 소리 나는 대로, 읽는 법은 한국어 화면에서 비움', () {
      expect(missionLabel(c, '바당', Lang.ko), '바당 미션');
      expect(missionLabel(c, '바당', Lang.en), startsWith('Badang '));
      expect(wordReading(c, '물질', Lang.ko), '');
      expect(wordReading(c, '물질', Lang.en), '[mul-jjil]');
    });
    test('크루 인사: 받침이 있으면 이야, 없으면 야', () {
      expect(introLine('테왁이', '혼저 옵서예!'), '나는 테왁이야! 혼저 옵서예!');
      expect(introLine('숭숭이', '안녕'), '나는 숭숭이야! 안녕');
      expect(introLine('숨비', '휘이~'), '나는 숨비야! 휘이~');
      expect(introLine('바당', '출발'), '나는 바당이야! 출발');
    });
    test('한글 낱말은 쪼개지 않고 띄어쓰기에서만 줄을 바꿔요', () {
      const j = '⁠';
      expect(keepWords('바당!'), '바$j당!');
      expect(keepWords('나는 구쟁이야!'), '나$j는 구$j쟁$j이$j야!');
      // 일본어 · 중국어 · 영어는 그대로(띄어쓰기가 없어 붙이면 줄을 못 바꿔요)
      expect(keepWords('「○△はバダン(海)!」'), '「○△はバダン(海)!」');
      expect(keepWords('Please look'), 'Please look');
      // 보이지 않는 표시만 더했으니 빼면 원래 글
      expect(keepWords('동그라미 세모는, 바당!').replaceAll(j, ''), '동그라미 세모는, 바당!');
    });
    test('말풍선 글은 문장마다 줄을 바꿔요', () {
      expect(bubbleText('눈으로만 봅서예! 손은 대지 맙서~').replaceAll('⁠', ''), '눈으로만 봅서예!\n손은 대지 맙서~');
      expect(bubbleText('하나. 둘? 셋').replaceAll('⁠', ''), '하나.\n둘?\n셋');
    });
    test('거리 글자', () {
      expect(distanceLabel(4, Lang.ko), '직선 약 4.0km');
      expect(distanceLabel(5.64, Lang.en), 'about 5.6 km (straight line)');
    });
    test('사진은 네 칸이 다 있을 때만, 웹 그림 주소는 앱 안의 그림으로', () {
      const full = CoastSpot(id: 'C1', name: '우도', imageUrl: '/coast/C010.svg', imageCredit: '직접 그린 그림', imageLicense: 'CC0', imageSourceUrl: '/coast/C010.svg');
      const half = CoastSpot(id: 'C2', name: '마라도', imageUrl: 'https://x/y.jpg');
      expect(photoFor('우도', [full])?.license, 'CC0');
      expect(photoFor('마라도', [half]), isNull);
      expect(photoFor('없는곳', [full]), isNull);
      expect(imageSource('/coast/C010.svg'), (isAsset: true, path: 'assets/coast/C010.svg'));
      expect(imageSource('https://upload.wikimedia.org/a.jpg').isAsset, isFalse);
    });

    test('AI 실사화 이미지는 표에 있는 명소만, 번호로 앱 파일 경로를 만듦', () {
      const udo = CoastSpot(id: 'C005', name: '우도');
      expect(aiPhotoFor('우도', [udo], {'C005': 'Google Gemini'}), (asset: 'assets/real_coast/C005.jpg', tool: 'Google Gemini'));
      expect(aiPhotoFor('우도', [udo], {}), isNull);
      expect(aiPhotoFor('우도', [udo], {'C005': ' '}), isNull);
      expect(aiPhotoFor('우도', [], {'C005': 'Google Gemini'}), isNull);
    });
  });

  group('바닷속 친구 계산', () {
    final items = [
      const SeaLifeStat(taxon: 'benthos', region: 'east', season: 'spring', samples: 20, speciesCount: 200, biomass: 1000, fishCount: 40, fishSpecies: ['옥돔']),
      const SeaLifeStat(taxon: 'benthos', region: 'west', season: 'spring', samples: 5, speciesCount: 100, biomass: 250),
      const SeaLifeStat(taxon: 'seaweed', region: 'east', season: 'spring', samples: 20, speciesCount: 50, biomass: 5000),
    ];
    test('칸 찾기, 최댓값은 같은 분류 안에서만', () {
      expect(cellFor(items, 'benthos', 'west', 'spring')?.speciesCount, 100);
      expect(cellFor(items, 'benthos', 'north', 'spring'), isNull);
      expect(maxBiomass(items, 'benthos'), 1000);
    });
    test('1~5 칸, 값이 없으면 0칸', () {
      expect(levelOf(1000, 1000), 5);
      expect(levelOf(1, 1000), 1);
      expect(levelOf(null, 1000), 0);
      expect(levelOf(10, 0), 0);
    });
    test('동그라미 넓이는 값에 비례', () {
      expect(bubbleSize(1000, 1000), 46);
      expect(bubbleSize(250, 1000), 30); // 14 + 32 × 0.5
      expect(bubbleSize(null, 1000), 0);
      expect(bubbleSize(5000, 1000), 46);
    });
    test('연도 · 숫자 · 위판 글자', () {
      expect(yearRange([2018, 2015, 2021]), '2015–2021');
      expect(yearRange([2020]), '2020');
      expect(roundNumber(1234.5), '1,235');
      expect(roundNumber(999), '999');
      expect(fishMeta('수협 위판 {days}일 · {count}종', 83, 43), '수협 위판 83일 · 43종');
      expect(fishMeta('x', null, 3), '');
    });
    test('물고기 보기는 저서동물 줄의 위판 기록을 읽어요', () {
      expect(viewTaxon('fish'), 'benthos');
      expect(hasViewData(items[0], 'fish'), isTrue);
      expect(hasViewData(items[1], 'fish'), isFalse);
      expect(glanceValue(items[0], 'fish'), (size: 40.0, label: 40));
      expect(glanceValue(items[0], 'benthos'), (size: 1000.0, label: 200));
      expect(glanceMax(items, 'fish'), 40);
    });
  });

  group('금어기 퀴즈', () {
    ClosedSeason row(String id, String name, String start, String end, {String group = 'benthos', String? exStart, String? exEnd}) =>
        ClosedSeason(id: id, name: name, group: group, start: start, end: end, exceptionStart: exStart, exceptionEnd: exEnd, scope: 'all');
    final items = [
      row('sora', '소라', '06-01', '08-31'),
      row('abalone', '전복', '10-01', '12-31'),
      row('sea_cucumber', '해삼', '07-01', '07-31'),
      row('obunjagi', '오분자기', '07-01', '08-31'),
      row('tilefish', '옥돔', '07-21', '08-20', group: 'fish'),
      row('agar', '우뭇가사리', '11-01', '03-31', group: 'seaweed'),
    ];

    test('네 언어로 날짜와 기간, 해를 넘기면 다음 해', () {
      expect(formatMonthDay('06-01', Lang.ko), '6월 1일');
      expect(formatMonthDay('06-01', Lang.en), 'Jun 1');
      expect(formatMonthDay('06-01', Lang.ja), '6月1日');
      expect(formatPeriod('06-01', '08-31', Lang.en), 'Jun 1 – Aug 31');
      expect(formatPeriod('11-01', '03-31', Lang.ko), '11월 1일 ~ 다음 해 3월 31일');
      expect(formatPeriod('11-01', '03-31', Lang.zh), '11月1日～隔年3月31日');
    });
    test('오늘이 금어기 안인지 (해 넘김, 첫날 · 마지막 날 포함)', () {
      expect(isClosedOn('06-01', '08-31', 6, 1), isTrue);
      expect(isClosedOn('06-01', '08-31', 8, 31), isTrue);
      expect(isClosedOn('06-01', '08-31', 9, 1), isFalse);
      expect(isClosedOn('11-01', '03-31', 12, 1), isTrue);
      expect(isClosedOn('11-01', '03-31', 2, 15), isTrue);
      expect(isClosedOn('11-01', '03-31', 4, 1), isFalse);
    });
    test('같은 무리에서 차례로, 보기는 서로 다른 기간 셋, 정답 자리는 돌아감', () {
      final q0 = buildQuiz(items, 'benthos', 0)!;
      expect(q0.item.name, '소라');
      expect(q0.choices[q0.answer], (start: '06-01', end: '08-31'));
      expect({for (final ch in q0.choices) '${ch.start}~${ch.end}'}, hasLength(3));
      expect(buildQuiz(items, 'benthos', 1)!.item.name, '전복');
      expect(buildQuiz(items, 'benthos', 4)!.item.name, '소라');
      expect([for (var n = 0; n < 3; n++) buildQuiz(items, 'benthos', n)!.answer], [0, 1, 2]);
    });
    test('예외 지역 기간은 틀린 보기로 쓰지 않고, 무리가 비면 null', () {
      final withEx = [row('sora', '소라', '06-01', '08-31', exStart: '07-01', exEnd: '08-31'), ...items.skip(1)];
      final q = buildQuiz(withEx, 'benthos', 0)!;
      expect(q.choices.map((ch) => '${ch.start}~${ch.end}'), isNot(contains('07-01~08-31')));
      expect(q.choices, hasLength(3));
      expect(buildQuiz(items, 'fish', 0)!.choices, hasLength(3));
      expect(buildQuiz(items.where((i) => i.group != 'seaweed').toList(), 'seaweed', 0), isNull);
    });
  });

  group('쓰레기 줍기 게임', () {
    test('웹과 같은 수열 · 같은 첫 판 배치 (web/src/lib/beach-game.ts 로 구한 값)', () {
      final g = rng(7);
      expect(g(), closeTo(0.011704753153026104, 1e-15));
      expect(g(), closeTo(0.06195825757458806, 1e-15));
      expect(g(), closeTo(0.97690763277933, 1e-14));
      final first = makeRound(1).items.take(4).map((it) => (it.kind, it.x, it.y, it.tilt)).toList();
      expect(first, [('bottle', 60.7, 36.1, 1), ('bag', 90.4, 86.4, -9), ('can', 59.5, 73.5, -3), ('net', 91.6, 59.7, 0)]);
    });
    test('쓰레기 8 + 바다 친구 4, 모래밭 안에', () {
      for (final seed in [1, 2, 3, 4, 5]) {
        final r = makeRound(seed);
        expect(r.items, hasLength(12));
        expect(trashCount(r), 8);
        for (final it in r.items) {
          expect(it.x, inInclusiveRange(8, 92));
          expect(it.y, inInclusiveRange(36, 88));
        }
      }
    });
    test('쓰레기는 줍고, 친구는 건드린 횟수만, 다 주우면 끝', () {
      var s = makeRound(3);
      final trash = s.items.firstWhere((it) => isTrash(it.kind));
      final friend = s.items.firstWhere((it) => !isTrash(it.kind));
      s = tap(s, trash.id);
      expect(s.picked, [trash.id]);
      expect(s.last, LastTap.trash);
      s = tap(s, friend.id);
      expect(s.mistakes, 1);
      expect(s.last, LastTap.friend);
      expect(identical(tap(s, trash.id), s), isTrue);
      for (final it in s.items.where((x) => isTrash(x.kind))) {
        s = tap(s, it.id);
      }
      expect(isCleared(s), isTrue);
      expect(s.last, LastTap.done);
      expect(identical(tap(s, friend.id), s), isTrue);
    });
    test('별: 0번 → 3, 1~2번 → 2, 3번부터 → 1', () {
      expect([starsFor(0), starsFor(1), starsFor(2), starsFor(3)], [3, 2, 2, 1]);
    });
    test('주운 뒤: 꽃게가 주운 자리에서 나타나 봉투로 가서 사라지고, 봉투는 그때 통 튀어요', () {
      expect(carryAt(0, 20, 30).opacity, 0);
      final mid = carryAt(150 + 1500 * 0.5, 20, 30);
      expect(mid.opacity, 1);
      expect(mid.x, greaterThan(20));
      expect(mid.x, lessThan(bagX));
      final end = carryAt(pickEffectMs.toDouble(), 20, 30);
      expect(end.x, bagX);
      expect(end.opacity, closeTo(0, 1e-9));
      expect(bagSquashAt(1000), (1, 1));
      expect(bagSquashAt(1350 + 450 * 0.4).$1, closeTo(1.18, 1e-9));
      expect(bagSquashAt(pickEffectMs + 500.0), (1, 1));
    });
  });

  group('녹음 목소리 고르기(웹 voice-clip 규칙)', () {
    test('바당이 인사는 한국어 화면만 녹음, 낱말 · 크루 · 이모는 언제나 녹음', () {
      expect(badangClip(BadangClip.hello, Lang.ko), 'voice/badang/hello.mp3');
      expect(badangClip(BadangClip.bye, Lang.en), isNull);
      // 마무리 인사는 제주어 글과 맞는 새 녹음이 올 때까지 한국어도 기기 음성
      expect(badangClip(BadangClip.bye, Lang.ko), isNull);
      expect(wordClip('테왁'), 'voice/badang/word-tewak.mp3');
      expect(wordClip('없는낱말'), isNull);
      expect(crewClip('sumbi'), 'voice/crew/sumbi.mp3');
      expect(crewClip('tewagi'), 'voice/crew/tewagi.wav');
      expect(crewClip('gujaengi'), 'voice/crew/gujaengi.wav');
      expect(crewClip('nobody'), isNull);
      expect(imoClip, 'voice/imo/line.mp3');
    });
    test('녹음 파일이 앱에 모두 들어 있어요', () {
      final all = [
        for (final c in BadangClip.values)
          if (badangClip(c, Lang.ko) case final f?) f, // 마무리(bye)는 지금 녹음을 쓰지 않아요
        for (final w in ['불턱', '테왁', '구쟁기', '물질']) wordClip(w)!,
        for (final id in ['tewagi', 'gujaengi', 'sumbi', 'sungsungi']) crewClip(id)!,
        imoClip,
      ];
      for (final f in all) {
        expect(File('assets/$f').existsSync(), isTrue, reason: f);
      }
    });
    test('녹음을 틀면 기기 음성은 읽지 않고, 못 틀면 기기 음성으로', () async {
      final s = SilentSpeaker();
      await s.say('불턱', lang: Lang.ko, voice: const Voice(pitch: 1, rate: 1), clip: 'voice/badang/word-bulteok.mp3');
      expect(s.clips.length, 1);
      expect(s.spoken, ['불턱']);
      s.clipsWork = true;
      await s.say('테왁', lang: Lang.ko, voice: const Voice(pitch: 1, rate: 1), clip: 'voice/badang/word-tewak.mp3');
      expect(s.clips.length, 2);
      expect(s.spoken, ['불턱']); // 녹음을 틀었으니 기기 음성은 그대로
    });
  });

  group('해녀 그림 영상 시간', () {
    final shots = evenShots(4, ms: 1000);
    test('컷 시작 · 지금 컷 · 진행', () {
      expect(totalMs(shots), 4000);
      expect(shotStart(shots, 2), 2000);
      expect(shotAt(shots, 0), 0);
      expect(shotAt(shots, 2500), 2);
      expect(shotAt(shots, 9999), 3);
      expect(progressOf(shots, 2000), 0.5);
    });
    test('흐르다 끝에 닿으면 멈춤, 앞 · 뒤 장면은 컷의 처음으로', () {
      expect(advance(shots, 3900, 500), (elapsed: 4000, ended: true));
      expect(stepShot(shots, 1500, 1), 2000);
      expect(stepShot(shots, 1500, -1), 0); // 0.5초만 봤으면 앞 컷으로
      expect(stepShot([3000, 3000], 4500, -1), 3000); // 1초 넘게 봤으면 지금 컷 처음
    });
    test('시계 글자', () {
      expect(formatClock(12500), '0:12');
      expect(formatClock(65000), '1:05');
    });
  });
}
