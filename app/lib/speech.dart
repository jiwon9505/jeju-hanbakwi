// 소리 내어 읽기(바다 낱말 · 크루 인사 · 바당이 · 영상 자막). 웹의 lib/speech.ts(브라우저 음성)와 같은 역할입니다.
// 화면은 Speaker 만 알고, 실제 기기 음성(flutter_tts)은 TtsSpeaker 가 맡습니다.
// 테스트에서는 SilentSpeaker 를 넣어 소리 없이 돌립니다.
import 'package:flutter/foundation.dart';
import 'package:flutter_tts/flutter_tts.dart';

import 'logic/voice_pick.dart';
import 'models/explorer_content.dart';
import 'models/lang.dart';

abstract class Speaker {
  /// 읽기 시작했으면 true. 기기에 음성이 없으면 false(화면은 조용히 넘어갑니다).
  Future<bool> speak(String text, {required Lang lang, required Voice voice, VoidCallback? onDone});
  Future<void> stop();
}

/// 아무 소리도 내지 않는 Speaker (테스트 · 음성이 없는 기기)
class SilentSpeaker implements Speaker {
  final spoken = <String>[];
  final voices = <Voice>[]; // 읽을 때 쓴 목소리(테스트에서 남자 어린이 · 해녀 할머니를 확인)

  @override
  Future<bool> speak(String text, {required Lang lang, required Voice voice, VoidCallback? onDone}) async {
    spoken.add(text);
    voices.add(voice);
    onDone?.call();
    return false;
  }

  @override
  Future<void> stop() async {}
}

class TtsSpeaker implements Speaker {
  final FlutterTts _tts = FlutterTts();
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
      await _tts.stop();
      _finish(); // 앞에서 읽던 것의 '끝남'을 먼저 알려 줍니다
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
  Future<void> stop() async {
    try {
      await _tts.stop();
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
