import 'package:flutter/material.dart';

import 'models/lang.dart';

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

/// 글꼴 이름. pubspec.yaml 의 fonts 와 같은 이름이어야 합니다(웹 globals.css 의 --font-* 와 같은 역할).
abstract final class KidFonts {
  static const base = 'Pretendard'; // 바탕 글꼴: 아래 글꼴에 없는 기호, 일본어 · 중국어 화면
  /// 학교안심 돌담체 한 가족(L · M · B). 본문 · 제목 · 대사 모두 이 글꼴이고 굵기로만 나눕니다.
  static const doldam = 'HakgyoansimDoldam';
  static const body = doldam; // 본문
  static const display = doldam; // 큰 제목
  static const round = doldam; // 캐릭터 대사

  static const light = FontWeight.w300; // L: 부제 · 보조 설명
  static const regular = FontWeight.w500; // M: 본문 · 대사
  static const bold = FontWeight.w700; // B: 제목 · 굵은 라벨 · 숫자

  /// 돌담체는 기본 자간이 넓어 글자 크기의 -6% 만큼 좁힙니다(발표 자료에서 자연스러웠던 값).
  /// Flutter 자간은 픽셀 값이라, 화면마다 크기를 따로 주는 제목 · 대사는 자주 쓰는 크기(22 · 18)에 맞춘 값을 씁니다.
  static const double tracking = -0.06;

  /// 영어 화면: 영문 글자는 한글보다 폭이 좁아 같은 값이면 붙어 보여 덜 좁힙니다(웹 --tracking-doldam-latin 과 같음).
  static const double latinTracking = -0.02;

  /// 언어별 자간 비율(글자 크기에 곱함). 일본어 · 중국어는 돌담체가 아니라 0.
  static double trackingFor(Lang lang) => switch (lang) {
        Lang.ko => tracking,
        Lang.en => latinTracking,
        _ => 0,
      };

  /// 같은 크기에서 작아 보여 테마의 본문 글자만 8% 키웁니다.
  static const double bodyScale = 1.08;

  /// 앱을 켤 때 미리 불러 둘 글꼴 파일(웹으로 실행할 때 늦게 내려와 글자 폭이 틀어지지 않게)
  static const files = {
    base: ['assets/fonts/Pretendard-Regular.otf', 'assets/fonts/Pretendard-Bold.otf'],
    doldam: [
      'assets/fonts/HakgyoansimDoldamL.ttf',
      'assets/fonts/HakgyoansimDoldamM.ttf',
      'assets/fonts/HakgyoansimDoldamB.ttf',
    ],
  };

  /// 글자 스타일 하나에 돌담체 굵기와 자간(크기의 -6%)을 입힙니다.
  static TextStyle apply(TextStyle? style, FontWeight weight, {double scale = 1, double ratio = tracking}) {
    final base = style ?? const TextStyle();
    final size = (base.fontSize ?? 14) * scale;
    return base.copyWith(fontFamily: doldam, fontSize: size, fontWeight: weight, letterSpacing: ratio * size);
  }

  /// Material 기본 글자 표를 돌담체로: 제목 · 단추 라벨 B, 본문 M, 작은 보조 글자 L.
  static TextTheme textTheme(TextTheme t, {double ratio = tracking}) => t.copyWith(
        displayLarge: apply(t.displayLarge, bold, ratio: ratio),
        displayMedium: apply(t.displayMedium, bold, ratio: ratio),
        displaySmall: apply(t.displaySmall, bold, ratio: ratio),
        headlineLarge: apply(t.headlineLarge, bold, ratio: ratio),
        headlineMedium: apply(t.headlineMedium, bold, ratio: ratio),
        headlineSmall: apply(t.headlineSmall, bold, ratio: ratio),
        titleLarge: apply(t.titleLarge, bold, ratio: ratio),
        titleMedium: apply(t.titleMedium, bold, ratio: ratio),
        titleSmall: apply(t.titleSmall, regular, ratio: ratio),
        bodyLarge: apply(t.bodyLarge, regular, scale: bodyScale, ratio: ratio),
        bodyMedium: apply(t.bodyMedium, regular, scale: bodyScale, ratio: ratio),
        bodySmall: apply(t.bodySmall, light, scale: bodyScale, ratio: ratio),
        labelLarge: apply(t.labelLarge, bold, ratio: ratio),
        labelMedium: apply(t.labelMedium, regular, ratio: ratio),
        labelSmall: apply(t.labelSmall, regular, ratio: ratio),
      );

  /// 한글 글꼴로 쓰는 언어. 일본어 · 중국어는 한글 전용 글꼴에 글자가 없어서 바탕 글꼴을 굵게 씁니다(웹 .lang-cjk 와 같음).
  static bool korean(Lang lang) => lang == Lang.ko || lang == Lang.en;
}

/// 제목 · 대사 글자 모양. 언어마다 글꼴이 달라서 테마에 넣어 두고 KidType.of(context) 로 꺼내 씁니다.
@immutable
class KidType extends ThemeExtension<KidType> {
  const KidType({required this.display, required this.round, this.ratio = 0});

  /// 큰 제목 — 한국어 · 영어는 돌담체 B, 일본어 · 중국어는 바탕 글꼴 굵게.
  /// 크기를 정할 때는 [displayAt] 을 써야 자간도 그 크기에 맞춰집니다.
  final TextStyle display;

  /// 캐릭터 대사(말풍선) — 한국어 · 영어는 돌담체 M. 크기는 [roundAt].
  final TextStyle round;

  /// 자간 비율(글자 크기에 곱함). Flutter 자간은 픽셀 값이라 크기마다 다시 계산합니다(웹의 em 과 같은 효과).
  final double ratio;

  /// 큰 제목을 [size] 크기로 — 자간은 그 크기의 [ratio] 배
  TextStyle displayAt(double size) => display.copyWith(fontSize: size, letterSpacing: ratio * size);

  /// 대사를 [size] 크기로 — 자간은 그 크기의 [ratio] 배
  TextStyle roundAt(double size) => round.copyWith(fontSize: size, letterSpacing: ratio * size);

  factory KidType.forLang(Lang lang) {
    const fallback = [KidFonts.base];
    if (!KidFonts.korean(lang)) {
      const bold = TextStyle(fontFamily: KidFonts.base, fontWeight: FontWeight.w800, fontFamilyFallback: fallback);
      return const KidType(display: bold, round: bold);
    }
    // 굵기는 돌담체에 실제로 있는 B(700) · M(500)만 씁니다(없는 굵기를 고르면 기계가 억지로 두껍게 그려 번져요).
    // 크기를 따로 주지 않고 쓰는 곳을 위해 자주 쓰는 크기(제목 22 · 대사 18) 기준 자간을 기본으로 둡니다.
    final ratio = KidFonts.trackingFor(lang);
    return KidType(
      ratio: ratio,
      display: TextStyle(
          fontFamily: KidFonts.display, fontWeight: KidFonts.bold, letterSpacing: ratio * 22, fontFamilyFallback: fallback),
      round: TextStyle(
          fontFamily: KidFonts.round, fontWeight: KidFonts.regular, letterSpacing: ratio * 18, fontFamilyFallback: fallback),
    );
  }

  static KidType of(BuildContext context) => Theme.of(context).extension<KidType>() ?? KidType.forLang(Lang.ko);

  @override
  KidType copyWith({TextStyle? display, TextStyle? round, double? ratio}) =>
      KidType(display: display ?? this.display, round: round ?? this.round, ratio: ratio ?? this.ratio);

  // 글꼴은 섞어 그릴 수 없어 반을 넘으면 새 것으로 바꿉니다.
  @override
  KidType lerp(KidType? other, double t) => t < 0.5 || other == null ? this : other;
}

/// 하단 탭 글자 크기: 한국어 · 영어 12, 한자 · 가나는 한 글자가 넓어 11
double navLabelSize(Lang lang) => KidFonts.korean(lang) ? 12 : 11;

ThemeData buildTheme([Lang lang = Lang.ko]) {
  final bodyFont = KidFonts.korean(lang) ? KidFonts.body : KidFonts.base;
  final scheme = ColorScheme.fromSeed(seedColor: KidColors.orange, brightness: Brightness.light).copyWith(
    primary: KidColors.orange,
    onPrimary: Colors.white,
    secondary: KidColors.blue,
    surface: Colors.white,
    onSurface: KidColors.ink,
    outline: KidColors.ink,
  );
  final theme = ThemeData(
    useMaterial3: true,
    colorScheme: scheme,
    scaffoldBackgroundColor: Colors.white,
    // 본문은 돌담체 M. 없는 글자(기호 등)는 Pretendard, 일본어 · 중국어 글자는 그다음 기기 글꼴로 그려요.
    fontFamily: bodyFont,
    fontFamilyFallback: const [KidFonts.base],
    extensions: [KidType.forLang(lang)],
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
      // 일본어 · 중국어 탭 글자(海の中の友だち 일곱 글자)는 12 면 한 칸(휴대폰 폭의 1/5)에 넘쳐 두 줄로 꺾이고 그림을 밀어 올려서 11 로
      labelTextStyle: WidgetStatePropertyAll(
        TextStyle(
          fontFamily: KidFonts.korean(lang) ? KidFonts.doldam : KidFonts.base,
          fontFamilyFallback: const [KidFonts.base],
          fontSize: navLabelSize(lang),
          fontWeight: FontWeight.w700,
          color: KidColors.ink,
        ),
      ),
    ),
  );
  // 한국어 · 영어만 글자 표에 돌담체 굵기 · 자간을 입힙니다(일본어 · 중국어는 바탕 글꼴 그대로).
  if (!KidFonts.korean(lang)) return theme;
  return theme.copyWith(textTheme: KidFonts.textTheme(theme.textTheme, ratio: KidFonts.trackingFor(lang)));
}
