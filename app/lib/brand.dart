import 'models/lang.dart';

/// 서비스 이름과 앱에만 있는 문구. 웹과 같은 문구는 assets/explorer/content.json(웹에서 옮겨 옴)을 씁니다.
class Brand {
  static const String name = '꼬마 탐험대';
  static const String tagline = '제주 바당 비밀 낱말';

  /// 하단 탭 '홈'. 웹은 한 페이지라 홈 메뉴가 없어서 앱에만 둡니다.
  static const Map<Lang, String> homeTab = {
    Lang.ko: '홈',
    Lang.en: 'Home',
    Lang.ja: 'ホーム',
    Lang.zh: '首頁',
  };

  /// 문구 파일을 읽지 못했을 때(앱이 죽지 않게) 보여 주는 안내.
  static const String contentError = '앱 안의 문구 파일을 읽지 못했어요. 앱을 다시 설치해 주세요.';
}
