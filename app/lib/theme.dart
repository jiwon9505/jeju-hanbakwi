import 'package:flutter/material.dart';

/// 디자인 토큰(docs/design.md). 이 값 몇 개만 바꾸면 브랜드 색이 통째로 바뀝니다.
class AppColors {
  static const primary = Color(0xFFF26B1D); // 감귤 오렌지: 주요 버튼, 선택된 칩
  static const primaryDark = Color(0xFFD4560F); // 눌림
  static const secondary = Color(0xFF0F766E); // 바다 틸: 태그, 링크
  static const ink = Color(0xFF1F2430); // 본문 글자
  static const muted = Color(0xFF6B7280); // 보조 글자
  static const line = Color(0xFFE7E2DA); // 테두리
  static const sand = Color(0xFFFAF7F2); // 페이지 바탕
  static const surface = Color(0xFFFFFFFF); // 카드 바탕
}

class AppRadius {
  static const double card = 16;
  static const double pill = 999;
}

/// 글꼴 토큰: 학교안심 돌담체(L·M·B). 화면 파일은 글꼴 이름 대신 굵기만 고릅니다.
class AppFont {
  static const family = 'HakgyoansimDoldam';
  static const light = FontWeight.w300; // L: 부제 · 보조 설명
  static const regular = FontWeight.w500; // M: 본문
  static const bold = FontWeight.w700; // B: 제목 · 굵은 라벨 · 숫자

  /// 돌담체는 기본 자간이 넓어 글자 크기의 -6% 만큼 좁힙니다(발표 자료에서 자연스러웠던 값).
  static const double tracking = -0.06;

  /// 같은 크기에서 작아 보여 본문만 8% 키웁니다. 제목은 원래도 커서 그대로 둡니다.
  static const double bodyScale = 1.08;

  /// 한 글자 스타일에 돌담체 · 굵기 · 자간을 입힙니다. 자간은 바뀐 크기에 맞춰 다시 계산합니다.
  static TextStyle apply(TextStyle? style, FontWeight weight, {double scale = 1}) {
    final base = style ?? const TextStyle();
    final size = (base.fontSize ?? 14) * scale;
    return base.copyWith(
      fontFamily: family,
      fontSize: size,
      fontWeight: weight,
      letterSpacing: tracking * size,
    );
  }

  /// Material 기본 글자 표 전체를 돌담체로 바꿉니다. 굵기 나눔은 여기 한 곳에서만 정합니다.
  static TextTheme textTheme(TextTheme t) => t.copyWith(
        displayLarge: apply(t.displayLarge, bold),
        displayMedium: apply(t.displayMedium, bold),
        displaySmall: apply(t.displaySmall, bold),
        headlineLarge: apply(t.headlineLarge, bold),
        headlineMedium: apply(t.headlineMedium, bold),
        headlineSmall: apply(t.headlineSmall, bold),
        titleLarge: apply(t.titleLarge, bold),
        titleMedium: apply(t.titleMedium, bold),
        titleSmall: apply(t.titleSmall, regular),
        bodyLarge: apply(t.bodyLarge, regular, scale: bodyScale),
        bodyMedium: apply(t.bodyMedium, regular, scale: bodyScale),
        bodySmall: apply(t.bodySmall, light, scale: bodyScale),
        labelLarge: apply(t.labelLarge, bold),
        labelMedium: apply(t.labelMedium, regular),
        labelSmall: apply(t.labelSmall, regular),
      );
}

ThemeData buildTheme() {
  final scheme = ColorScheme.fromSeed(
    seedColor: AppColors.primary,
    brightness: Brightness.light,
  ).copyWith(
    primary: AppColors.primary,
    secondary: AppColors.secondary,
    surface: AppColors.surface,
    onSurface: AppColors.ink,
    outline: AppColors.line,
  );
  const pill = StadiumBorder();
  final theme = ThemeData(
    useMaterial3: true,
    colorScheme: scheme,
    scaffoldBackgroundColor: AppColors.sand,
    // 글꼴은 앱에 함께 넣은 학교안심 돌담체를 씁니다. (pubspec.yaml 의 fonts)
    fontFamily: AppFont.family,
    // textTheme 은 여기서 주지 않고, 다 만든 뒤 아래에서 기본 표에 돌담체를 입힙니다.
    // (기본 글자색은 colorScheme 의 onSurface 에서 오고, 스타일마다 글꼴을 직접 적어 Roboto 가 끼어들지 않습니다)
    appBarTheme: const AppBarTheme(
      backgroundColor: AppColors.sand,
      foregroundColor: AppColors.ink,
      elevation: 0,
      scrolledUnderElevation: 0,
    ),
    cardTheme: CardThemeData(
      color: AppColors.surface,
      elevation: 0,
      margin: EdgeInsets.zero,
      clipBehavior: Clip.antiAlias,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(AppRadius.card),
        side: const BorderSide(color: AppColors.line),
      ),
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: ButtonStyle(
        shape: const WidgetStatePropertyAll(pill),
        backgroundColor: WidgetStateProperty.resolveWith(
          (s) => s.contains(WidgetState.pressed) ? AppColors.primaryDark : AppColors.primary,
        ),
        foregroundColor: const WidgetStatePropertyAll(Colors.white),
        padding: const WidgetStatePropertyAll(EdgeInsets.symmetric(horizontal: 20, vertical: 14)),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: ButtonStyle(
        shape: const WidgetStatePropertyAll(pill),
        side: const WidgetStatePropertyAll(BorderSide(color: AppColors.line)),
        foregroundColor: const WidgetStatePropertyAll(AppColors.ink),
        padding: const WidgetStatePropertyAll(EdgeInsets.symmetric(horizontal: 20, vertical: 14)),
      ),
    ),
    chipTheme: ChipThemeData(
      shape: const StadiumBorder(side: BorderSide(color: AppColors.line)),
      backgroundColor: AppColors.surface,
      selectedColor: AppColors.primary,
      // 칩 글자 스타일에는 글꼴과 크기를 꼭 함께 적습니다.
      // 색만 적으면 칩이 기본 글꼴로 너비를 재서, 웹 실행에서 한글이 잘려 보입니다.
      labelStyle: AppFont.apply(const TextStyle(fontSize: 14, color: AppColors.ink), AppFont.regular),
      secondaryLabelStyle: AppFont.apply(const TextStyle(fontSize: 14, color: Colors.white), AppFont.regular),
      checkmarkColor: Colors.white,
      showCheckmark: false,
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: AppColors.surface,
      contentPadding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(AppRadius.pill),
        borderSide: const BorderSide(color: AppColors.line),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(AppRadius.pill),
        borderSide: const BorderSide(color: AppColors.line),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(AppRadius.pill),
        borderSide: const BorderSide(color: AppColors.primary, width: 2),
      ),
    ),
    navigationBarTheme: NavigationBarThemeData(
      backgroundColor: AppColors.surface,
      indicatorColor: AppColors.primary.withValues(alpha: 0.15),
    ),
  );
  return theme.copyWith(
    textTheme: AppFont.textTheme(theme.textTheme),
    primaryTextTheme: AppFont.textTheme(theme.primaryTextTheme),
  );
}
