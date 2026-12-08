// 배경음악 컨트롤러 — 제주 밤바다 창작 어쿠스틱 BGM(assets/audio/jeju-night-bgm.mp3, CC0) 반복 재생.
// 화면과 오디오 재생을 분리해 두고(AGENTS.md), 테스트에서는 가짜 플레이어를 넣습니다.
import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/foundation.dart';

const bgmAsset = 'audio/jeju-night-bgm.mp3';

abstract class BgmPlayer {
  Future<void> start(String assetPath, double volume);
  Future<void> stop();
  void dispose();
}

class AudioBgmPlayer implements BgmPlayer {
  AudioPlayer? _player;

  @override
  Future<void> start(String assetPath, double volume) async {
    try {
      final p = _player ??= AudioPlayer();
      await p.setReleaseMode(ReleaseMode.loop);
      await p.setVolume(volume);
      await p.play(AssetSource(assetPath));
    } catch (_) {
      // 오디오를 못 쓰는 환경(테스트 · 브라우저 정책)에서는 조용히 넘어갑니다.
    }
  }

  @override
  Future<void> stop() async {
    try {
      await _player?.stop();
    } catch (_) {}
  }

  @override
  void dispose() {
    try {
      _player?.dispose();
    } catch (_) {}
  }
}

class BgmController extends ChangeNotifier {
  BgmController({BgmPlayer? player, this.volume = 0.16}) : _player = player ?? AudioBgmPlayer();

  final BgmPlayer _player;
  final double volume;
  bool _playing = false;
  bool _mutedByUser = false;

  bool get playing => _playing;

  Future<void> play() async {
    _mutedByUser = false;
    if (_playing) return;
    _playing = true;
    notifyListeners();
    await _player.start(bgmAsset, volume);
  }

  Future<void> stop() async {
    _mutedByUser = true;
    if (!_playing) return;
    _playing = false;
    notifyListeners();
    await _player.stop();
  }

  Future<void> toggle() => _playing ? stop() : play();

  /// 시작 화면 '탐험 시작'을 누를 때: 사용자가 끈 적이 없으면 은은하게 켭니다.
  Future<void> playIfWanted() async {
    if (!_mutedByUser) await play();
  }

  @override
  void dispose() {
    _player.dispose();
    super.dispose();
  }
}
