// 기기 음성 목록에서 남자 · 여자 목소리를 고르는 계산(웹 lib/speech.ts 의 pickVoice 와 같은 생각).
// 기기는 음성의 성별을 알려 주지 않아서 음성 이름으로 알아봅니다. 화면 없이 테스트할 수 있게 순수 함수로 둡니다.
import '../models/explorer_content.dart';

/// 기기 음성 하나. installed: 내려받아 둔 음성인지, local: 인터넷 없이도 읽는지
typedef TtsVoice = ({String name, String locale, bool installed, bool local});

// 남자 음성 이름.
// 안드로이드 Google 음성은 이름 가운데 세 글자로 목소리가 정해져 있어요(ko-kr-x-kod-local 처럼).
//   한국어 koc · kod, 영어 iol · iom · tpd, 일본어 jac · jad, 중국어 ccd · ctd 가 남자 목소리입니다.
// 나머지는 웹과 같은 이름 목록(Edge · 크롬 · 아이폰 음성).
final _male = RegExp(
  r'-x-(koc|kod|iol|iom|tpd|jac|jad|ccd|ctd)-'
  r'|\b(male|injoon|hyunsu|bongjin|gookmin|guy|davis|andrew|brian|christopher|eric|roger|daniel|alex|aaron|keita|naoki|daichi|yunjhe|zhiwei|yunxi|yunyang)\b',
  caseSensitive: false,
);

bool isMaleVoice(String name) => _male.hasMatch(name) && !name.toLowerCase().contains('female');

/// flutter_tts 가 주는 음성 정보(Map)를 TtsVoice 로. 안드로이드가 아니면 features 가 없어 '설치됨 · 기기 안'으로 봅니다.
TtsVoice? voiceFromMap(Map<Object?, Object?> m) {
  final name = m['name'], locale = m['locale'];
  if (name is! String || locale is! String) return null;
  final features = '${m['features'] ?? ''}';
  return (
    name: name,
    locale: locale,
    installed: !features.contains('notInstalled'),
    local: '${m['network_required'] ?? '0'}' == '0',
  );
}

/// 그 언어(langTag 예: ko-KR)의 음성 가운데 원하는 성별을 고릅니다. 맞는 성별이 없으면 그 언어의 다른 음성, 그것도 없으면 null.
/// 점수: 성별이 맞음 20 > 언어 · 지역까지 같음 10 > 인터넷 없이 읽음 3. 내려받지 않은 음성은 고르지 않아요(소리가 안 나서).
TtsVoice? pickVoice(List<TtsVoice> voices, String langTag, VoiceGender gender) {
  String norm(String s) => s.toLowerCase().replaceAll('_', '-');
  final want = norm(langTag);
  final prefix = want.substring(0, 2);
  TtsVoice? best;
  var bestScore = -1;
  for (final v in voices) {
    final locale = norm(v.locale);
    if (!v.installed || !locale.startsWith(prefix)) continue;
    var score = locale == want ? 10 : 0;
    if (v.local) score += 3;
    if (isMaleVoice(v.name) == (gender == VoiceGender.male)) score += 20;
    if (score > bestScore) {
      best = v;
      bestScore = score;
    }
  }
  return best;
}
