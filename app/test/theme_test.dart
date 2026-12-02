// 글꼴: 웹 globals.css 와 같은 규칙인지(본문 Do Hyeon · 제목 Black Han Sans · 대사 Jua, 일본어 · 중국어는 바탕 글꼴 굵게),
// 그리고 앱에 넣은 글꼴 파일이 빠짐없이 있는지 봅니다.
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/models/lang.dart';
import 'package:jeju_hanbakwi/theme.dart';

void main() {
  test('한국어 · 영어는 웹과 같은 세 한글 글꼴', () {
    for (final lang in [Lang.ko, Lang.en]) {
      final theme = buildTheme(lang);
      expect(theme.textTheme.bodyMedium?.fontFamily, KidFonts.body, reason: '$lang 본문');
      final type = theme.extension<KidType>()!;
      expect(type.display.fontFamily, KidFonts.display);
      expect(type.round.fontFamily, KidFonts.round);
      // 굵기가 하나뿐인 글꼴이라 억지로 굵게 그리지 않아요
      expect(type.display.fontWeight, FontWeight.normal);
    }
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
