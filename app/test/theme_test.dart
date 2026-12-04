import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/theme.dart';

void main() {
  final t = buildTheme().textTheme;

  test('모든 글자 스타일이 학교안심 돌담체를 쓴다', () {
    for (final s in [t.displayLarge, t.titleLarge, t.bodyMedium, t.bodySmall, t.labelLarge]) {
      expect(s?.fontFamily, AppFont.family);
    }
  });

  test('굵기 나눔: 제목 B · 본문 M · 보조 L', () {
    expect(t.titleLarge?.fontWeight, FontWeight.w700);
    expect(t.bodyMedium?.fontWeight, FontWeight.w500);
    expect(t.bodySmall?.fontWeight, FontWeight.w300);
  });

  test('본문은 8% 커지고 자간은 크기의 -6%', () {
    final body = t.bodyMedium!;
    expect(body.fontSize, closeTo(14 * 1.08, 0.01));
    expect(body.letterSpacing, closeTo(-0.06 * body.fontSize!, 0.001));
  });

  test('칩 글자도 돌담체', () {
    expect(buildTheme().chipTheme.labelStyle?.fontFamily, AppFont.family);
  });
}
