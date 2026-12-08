// 소리 내어 읽기(바다 낱말 · 크루 인사 · 바당이 · 영상 자막). 웹의 lib/speech.ts(브라우저 음성) · voice-clip.ts(녹음)와 같은 역할입니다.
// 화면은 Speaker 만 알고, 실제 기기 음성(flutter_tts) · 녹음 재생(audioplayers)은 TtsSpeaker 가 맡습니다.
// 테스트에서는 SilentSpeaker 를 넣어 소리 없이 돌립니다.
import 'dart:async';

import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_tts/flutter_tts.dart';

import 'logic/voice_pick.dart';
import 'models/explorer_content.dart';
import 'models/lang.dart';

abstract class Speaker {
  /// 읽기 시작했으면 true. 기기에 음성이 없으면 false(화면은 조용히 넘어갑니다).
  Future<bool> speak(String text, {required Lang lang, required Voice voice, VoidCallback? onDone});

  /// 녹음 파일(assets/ 아래 경로)을 틀어요. 틀지 못하면(파일 없음 · 기기 문제) false.
  Future<bool> play(String asset, {VoidCallback? onDone, double rate = 1});
  Future<void> stop();
}

extension SpeakerSay on Speaker {
  /// 녹음이 있으면 녹음을, 없거나 못 틀면 기기 음성으로 읽어요(웹 playClip 의 onFail → 브라우저 음성).
  Future<bool> say(String text, {required Lang lang, required Voice voice, String? clip, double clipRate = 1, VoidCallback? onDone}) async {
    if (clip != null && await play(clip, onDone: onDone, rate: clipRate)) return true;
    return speak(text, lang: lang, voice: voice, onDone: onDone);
  }
}

/// 아무 소리도 내지 않는 Speaker (테스트 · 음성이 없는 기기)
class SilentSpeaker implements Speaker {
  final spoken = <String>[];
  final voices = <Voice>[]; // 읽을 때 쓴 목소리(테스트에서 남자 어린이 · 해녀 할머니를 확인)
  final clips = <String>[]; // 틀려고 한 녹음 파일

  /// 녹음을 틀 수 있는 척할지. 기본은 false — 녹음을 못 틀어 기기 음성으로 넘어가는 길을 확인해요.
  bool clipsWork = false;

  @override
  Future<bool> speak(String text, {required Lang lang, required Voice voice, VoidCallback? onDone}) async {
    spoken.add(text);
    voices.add(voice);
    onDone?.call();
    return false;
  }

  @override
  Future<bool> play(String asset, {VoidCallback? onDone, double rate = 1}) async {
    clips.add(asset);
    if (clipsWork) onDone?.call();
    return clipsWork;
  }

  @override
  Future<void> stop() async {}
}

class TtsSpeaker implements Speaker {
  final FlutterTts _tts = FlutterTts();
  final AudioPlayer _player = AudioPlayer();
  StreamSubscription<void>? _clipDone;
  VoidCallback? _onDone;
  List<TtsVoice>? _voices; // 기기 음성 목록(처음 말할 때 한 번만 불러 둡니다)

  TtsSpeaker() {
    _tts.setCompletionHandler(_finish);
    _tts.setCancelHandler(_finish);
    _tts.setErrorHandler((_) => _finish());
  }

  void _finish() {
    final done = _onDone;
    _onDone = null;
    done?.call();
  }

  @override
  Future<bool> speak(String text, {required Lang lang, required Voice voice, VoidCallback? onDone}) async {
    try {
      await stop(); // 읽던 기기 음성 · 녹음을 멈추고, 앞의 '끝남'을 먼저 알려 줍니다
      _onDone = onDone;
      await _tts.setLanguage(lang.speech);
      // 남자 어린이 · 해녀 할머니처럼 성별에 맞는 음성을 골라요. 못 고르면(목록이 없는 기기) 기본 음성 그대로.
      final picked = pickVoice(await _loadVoices(), lang.speech, voice.gender);
      if (picked != null) await _tts.setVoice({'name': picked.name, 'locale': picked.locale});
      // 개발 중(flutter run)에만: 어떤 기기 음성으로 읽는지 터미널에 적어 둡니다.
      if (kDebugMode) debugPrint('🔊 ${voice.gender.name} · ${picked?.name ?? '기본 음성'} · 높이 ${voice.pitch}: $text');
      await _tts.setPitch(voice.pitch.clamp(0.5, 2.0));
      // 웹 음성은 1.0 이 보통 빠르기, 휴대폰 음성은 0.5 가 보통 빠르기라 반으로 맞춥니다.
      await _tts.setSpeechRate(kIsWeb ? voice.rate : voice.rate * 0.5);
      await _tts.speak(text);
      return true;
    } catch (_) {
      _finish();
      return false; // 음성을 쓸 수 없는 기기 — 화면은 움직임만 보여 줍니다
    }
  }

  @override
  Future<bool> play(String asset, {VoidCallback? onDone, double rate = 1}) async {
    try {
      await stop(); // 읽던 기기 음성 · 녹음을 먼저 멈춰요
      _onDone = onDone;
      _clipDone = _player.onPlayerComplete.listen((_) => _finish());
      await _player.setPlaybackRate(rate); // 크루마다 조금씩 다른 빠르기(높이도 함께)
      await _player.play(AssetSource(asset));
      return true;
    } catch (_) {
      _onDone = null; // 못 틀었어요 — 부른 쪽이 기기 음성으로 대신 읽어요(끝남 알림은 그쪽에서)
      return false;
    }
  }

  @override
  Future<void> stop() async {
    try {
      await _tts.stop();
    } catch (_) {}
    try {
      await _clipDone?.cancel();
      _clipDone = null;
      await _player.stop();
    } catch (_) {}
    _finish();
  }

  Future<List<TtsVoice>> _loadVoices() async {
    if (_voices != null) return _voices!;
    try {
      final list = await _tts.getVoices;
      _voices = [
        for (final m in (list as List? ?? const [])) voiceFromMap(Map<Object?, Object?>.from(m as Map)),
      ].whereType<TtsVoice>().toList();
    } catch (_) {
      _voices = const [];
    }
    return _voices!;
  }
}
