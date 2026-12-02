/// 화면 언어 네 가지. 웹의 Lang("ko" | "en" | "ja" | "zh")과 같습니다. 중국어는 번체입니다.
enum Lang {
  ko('ko-KR'),
  en('en-US'),
  ja('ja-JP'),
  zh('zh-TW');

  const Lang(this.speech);

  /// 기기 음성에 넘길 언어 표시
  final String speech;

  /// JSON 의 "ko" · "en" … 글자로 찾습니다. 모르는 값이면 한국어.
  static Lang parse(String code) => Lang.values.firstWhere((l) => l.name == code, orElse: () => Lang.ko);
}

/// 네 언어로 적은 글 하나. 빠진 언어가 있으면 한국어로 대신 보여 줍니다(빈칸이 되지 않게).
class Localized {
  const Localized(this._text);
  final Map<Lang, String> _text;

  factory Localized.fromJson(Object? json) {
    final map = (json as Map?) ?? const {};
    return Localized({for (final e in map.entries) Lang.parse(e.key as String): '${e.value}'});
  }

  String of(Lang lang) => _text[lang] ?? _text[Lang.ko] ?? '';
  String get ko => of(Lang.ko);
}
