import 'package:flutter/material.dart';

/// 디자인 토큰. 웹 globals.css 의 --color-kid-* 와 같은 값입니다(docs/design.md 의 '꼬마 탐험대' 표).
/// 색은 이 한 곳에서만 정의하고, 화면에서는 KidColors.xxx 로만 씁니다.
class KidColors {
  static const ink = Color(0xFF141414); // 굵은 테두리 · 글자
  static const orange = Color(0xFFFF4D12); // 주요 버튼 · 강조
  static const tangerine = Color(0xFFFF8A00);
  static const yellow = Color(0xFFFFD21A); // 동쪽 해안
  static const mint = Color(0xFF6FE6C8); // 북쪽 해안
  static const coral = Color(0xFFFF7A45); // 남쪽 해안
  static const lime = Color(0xFFC6FF1A); // 서쪽 해안
  static const blue = Color(0xFF3D8BFF);
  static const sky = Color(0xFFF4FBFF); // 지도 구역 바탕
  static const seaLight = Color(0xFFD8F0FF);
  static const yellowLight = Color(0xFFFFF6CC);
  static const mintLight = Color(0xFFE3FAF3);
  static const coralLight = Color(0xFFFFE4D8);
  static const limeLight = Color(0xFFF1FFC4);
  static const gray = Color(0xFFE6E6E6); // 고르지 않은 권역
  static const red = Color(0xFFE5262B); // 금지 표시
  static const sand = Color(0xFFE9C98F); // 쓰레기 줍기 모래밭

  /// 보조 글자(웹의 text-kid-ink/70)
  static Color get muted => ink.withValues(alpha: 0.7);
}

class KidRadius {
  static const double card = 22;
  static const double box = 14;
  static const double pill = 999;
}

/// 굵은 테두리 두께(웹의 border-[2.5px])
const double kidBorder = 2.5;

/// 웹의 shadow-pop(4px 4px 0 검정) — 오려 붙인 스티커처럼 보이게 하는 그림자
const List<BoxShadow> kidPop = [BoxShadow(color: KidColors.ink, offset: Offset(4, 4))];

ThemeData buildTheme() {
  final scheme = ColorScheme.fromSeed(seedColor: KidColors.orange, brightness: Brightness.light).copyWith(
    primary: KidColors.orange,
    onPrimary: Colors.white,
    secondary: KidColors.blue,
    surface: Colors.white,
    onSurface: KidColors.ink,
    outline: KidColors.ink,
  );
  return ThemeData(
    useMaterial3: true,
    colorScheme: scheme,
    scaffoldBackgroundColor: Colors.white,
    // 글꼴은 앱에 함께 넣은 Pretendard 를 씁니다. (pubspec.yaml 의 fonts)
    // 일본어 · 중국어 글자는 Pretendard 에 없어 기기의 글꼴로 자연스럽게 바뀝니다.
    fontFamily: 'Pretendard',
    appBarTheme: const AppBarTheme(
      backgroundColor: Colors.white,
      foregroundColor: KidColors.ink,
      elevation: 0,
      scrolledUnderElevation: 0,
      shape: Border(bottom: BorderSide(color: KidColors.ink, width: kidBorder)),
    ),
    navigationBarTheme: NavigationBarThemeData(
      backgroundColor: Colors.white,
      indicatorColor: KidColors.yellow,
      labelTextStyle: const WidgetStatePropertyAll(
        TextStyle(fontFamily: 'Pretendard', fontSize: 12, fontWeight: FontWeight.w700, color: KidColors.ink),
      ),
    ),
  );
}
