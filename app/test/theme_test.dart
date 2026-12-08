// 글꼴: 학교안심 돌담체 규칙인지(본문 M · 제목 B · 대사 M · 보조 L, 일본어 · 중국어는 바탕 글꼴 굵게),
// 그리고 앱에 넣은 글꼴 파일이 빠짐없이 있는지 봅니다.
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/models/lang.dart';
import 'package:jeju_hanbakwi/theme.dart';

void main() {
  test('한국어 · 영어는 돌담체: 제목 B · 대사 M · 본문 M · 보조 L', () {
    for (final lang in [Lang.ko, Lang.en]) {
      final theme = buildTheme(lang);
      expect(theme.textTheme.bodyMedium?.fontFamily, KidFonts.doldam, reason: '$lang 본문');
      expect(theme.textTheme.bodyMedium?.fontWeight, KidFonts.regular);
      expect(theme.textTheme.bodySmall?.fontWeight, KidFonts.light);
      expect(theme.textTheme.titleLarge?.fontWeight, KidFonts.bold);
      final type = theme.extension<KidType>()!;
      expect(type.display.fontFamily, KidFonts.doldam);
      expect(type.display.fontWeight, KidFonts.bold);
      expect(type.round.fontFamily, KidFonts.doldam);
      expect(type.round.fontWeight, KidFonts.regular);
    }
  });

  test('돌담체 자간은 크기의 -6%, 본문은 8% 크게', () {
    final body = buildTheme(Lang.ko).textTheme.bodyMedium!;
    expect(body.fontSize, closeTo(14 * 1.08, 0.01));
    expect(body.letterSpacing, closeTo(-0.06 * body.fontSize!, 0.001));
    expect(KidType.forLang(Lang.ko).display.letterSpacing, closeTo(-0.06 * 22, 0.001));
  });

  test('제목 · 대사 자간은 정한 크기에 맞춰(웹 em 과 같게), 영어는 -2%, 일본어 · 중국어는 0', () {
    final ko = KidType.forLang(Lang.ko);
    expect(ko.displayAt(46).letterSpacing, closeTo(-0.06 * 46, 0.001));
    expect(ko.displayAt(13).letterSpacing, closeTo(-0.06 * 13, 0.001));
    expect(ko.roundAt(19).fontSize, 19);
    expect(KidType.forLang(Lang.en).displayAt(22).letterSpacing, closeTo(-0.02 * 22, 0.001));
    expect(buildTheme(Lang.en).textTheme.bodyMedium!.letterSpacing, closeTo(-0.02 * 14 * 1.08, 0.001));
    expect(KidType.forLang(Lang.ja).displayAt(22).letterSpacing, 0);
  });

  test('일본어 · 중국어는 한글 전용 글꼴 대신 바탕 글꼴을 굵게', () {
    for (final lang in [Lang.ja, Lang.zh]) {
      final theme = buildTheme(lang);
      expect(theme.textTheme.bodyMedium?.fontFamily, KidFonts.base);
      final type = theme.extension<KidType>()!;
      expect(type.display.fontFamily, KidFonts.base);
      expect(type.display.fontWeight, FontWeight.w800);
      expect(type.round.fontFamily, KidFonts.base);
    }
  });

  test('글꼴 파일이 모두 있고, pubspec.yaml 에도 같은 이름으로 적혀 있어요', () {
    final pubspec = File('pubspec.yaml').readAsStringSync();
    for (final entry in KidFonts.files.entries) {
      expect(pubspec, contains('family: ${entry.key}'));
      for (final path in entry.value) {
        expect(File(path).existsSync(), isTrue, reason: path);
        expect(pubspec, contains('asset: $path'));
      }
    }
  });

  test('하단 탭 글자: 일본어 · 중국어는 한 줄에 들어가게 조금 작게', () {
    expect(navLabelSize(Lang.ko), 12);
    expect(navLabelSize(Lang.ja), 11);
    final style = buildTheme(Lang.ja).navigationBarTheme.labelTextStyle!.resolve({});
    expect(style!.fontSize, 11);
  });
}
