import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/controllers/bgm_controller.dart';

class _FakeBgmPlayer implements BgmPlayer {
  final List<String> started = [];
  int stops = 0;
  bool disposed = false;

  @override
  Future<void> start(String assetPath, double volume) async => started.add(assetPath);

  @override
  Future<void> stop() async => stops++;

  @override
  void dispose() => disposed = true;
}

void main() {
  test('배경음악 파일이 app/assets/audio/ 에 존재한다', () {
    expect(File('assets/$bgmAsset').existsSync(), isTrue);
  });

  test('BgmController 켜기 · 끄기 · 토글 · 사용자가 끄면 playIfWanted 가 다시 켜지 않는다', () async {
    final fake = _FakeBgmPlayer();
    final bgm = BgmController(player: fake);

    expect(bgm.playing, isFalse);
    await bgm.playIfWanted();
    expect(bgm.playing, isTrue);
    expect(fake.started, [bgmAsset]);

    await bgm.toggle();
    expect(bgm.playing, isFalse);
    expect(fake.stops, 1);

    // 사용자가 끈 뒤에는 playIfWanted 로 다시 켜지 않음
    await bgm.playIfWanted();
    expect(bgm.playing, isFalse);
    expect(fake.started.length, 1);

    // 직접 다시 켜면 재생
    await bgm.toggle();
    expect(bgm.playing, isTrue);
    expect(fake.started.length, 2);

    bgm.dispose();
    expect(fake.disposed, isTrue);
  });
}
