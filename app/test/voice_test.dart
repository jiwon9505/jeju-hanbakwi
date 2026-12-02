// 목소리 고르기: 꼬마 탐험대는 남자 어린이, 해녀 이모는 해녀 할머니. 음성 이름으로 성별을 알아보는 규칙을 시험합니다.
// 음성 목록은 안드로이드 에뮬레이터(Google 음성)에서 실제로 받은 이름입니다.
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/logic/voice_pick.dart';
import 'package:jeju_hanbakwi/models/explorer_content.dart';

import 'support.dart';

TtsVoice v(String name, String locale, {bool installed = true, bool local = true}) =>
    (name: name, locale: locale, installed: installed, local: local);

void main() {
  final android = [
    v('ko-kr-x-ism-network', 'ko-KR', local: false),
    v('ko-kr-x-ism-local', 'ko-KR'),
    v('ko-kr-x-kob-local', 'ko-KR'),
    v('ko-kr-x-kod-network', 'ko-KR', local: false),
    v('ko-kr-x-kod-local', 'ko-KR'),
    v('ko-KR-language', 'ko-KR'),
    v('en-us-x-iom-local', 'en-US'),
    v('en-us-x-tpf-local', 'en-US'),
    v('ja-jp-x-jad-local', 'ja-JP', installed: false), // 내려받지 않은 음성
    v('ja-jp-x-htm-local', 'ja-JP'),
  ];

  test('음성 이름으로 남자 목소리를 알아봐요', () {
    expect(isMaleVoice('ko-kr-x-kod-local'), isTrue);
    expect(isMaleVoice('ko-kr-x-koc-network'), isTrue);
    expect(isMaleVoice('en-us-x-iom-local'), isTrue);
    expect(isMaleVoice('ko-kr-x-ism-local'), isFalse);
    expect(isMaleVoice('Microsoft InJoon Online (Natural) - Korean'), isTrue);
    expect(isMaleVoice('Microsoft SunHi Online (Natural) - Korean'), isFalse);
    expect(isMaleVoice('Google female voice'), isFalse);
  });

  test('남자 어린이는 인터넷 없이 읽는 한국어 남자 음성, 해녀 할머니는 한국어 여자 음성', () {
    expect(pickVoice(android, 'ko-KR', VoiceGender.male)?.name, 'ko-kr-x-kod-local');
    final grandma = pickVoice(android, 'ko-KR', VoiceGender.female)!;
    expect(isMaleVoice(grandma.name), isFalse);
    expect(grandma.local, isTrue);
    expect(pickVoice(android, 'en-US', VoiceGender.male)?.name, 'en-us-x-iom-local');
  });

  test('맞는 성별이 없거나 내려받지 않았으면 그 언어의 다른 음성, 언어가 없으면 null', () {
    expect(pickVoice(android, 'ja-JP', VoiceGender.male)?.name, 'ja-jp-x-htm-local');
    expect(pickVoice(android, 'zh-TW', VoiceGender.male), isNull);
    expect(pickVoice(const [], 'ko-KR', VoiceGender.male), isNull);
  });

  test('flutter_tts 음성 정보 읽기(안드로이드 · 다른 기기)', () {
    final a = voiceFromMap({'name': 'ko-kr-x-kod-network', 'locale': 'ko-KR', 'features': 'networkTimeoutMs\tnotInstalled', 'network_required': '1'})!;
    expect(a.installed, isFalse);
    expect(a.local, isFalse);
    final b = voiceFromMap({'name': 'Yuna', 'locale': 'ko-KR'})!;
    expect(b.installed && b.local, isTrue);
    expect(voiceFromMap({'name': 3}), isNull);
  });

  test('목소리: 바당이는 웹에서 남자, 꼬마 탐험대는 asBoy 로 남자, 해녀 할머니는 낮고 느린 여자', () {
    final c = loadContent();
    expect(c.badangVoice.gender, VoiceGender.male);
    expect(c.wordVoice.gender, VoiceGender.female); // 웹 값에는 성별이 없어서
    expect(c.wordVoice.asBoy.gender, VoiceGender.male);
    expect(c.wordVoice.asBoy.pitch, c.wordVoice.pitch);
    expect(Voice.haenyeoGrandma.gender, VoiceGender.female);
    expect(Voice.haenyeoGrandma.pitch, lessThan(1));
    expect(Voice.haenyeoGrandma.rate, lessThan(1));
  });
}
