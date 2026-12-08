// 해녀 삼춘 영상 번역 자막: 파일 고르기 · VTT 읽기 · 시간 → 자막(웹 story-caption.test.ts 와 같은 규칙)
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/logic/video_caption.dart';
import 'package:jeju_hanbakwi/models/lang.dart';

void main() {
  test('한국어 화면은 자막 없음(영상에 박혀 있어요), 다른 언어는 그 언어 파일', () {
    const video = 'assets/haenyeo_video/bulteok.mp4';
    expect(captionAsset(video, Lang.ko), isNull);
    expect(captionAsset(video, Lang.en), 'assets/haenyeo_video/bulteok.en.vtt');
    expect(captionAsset(video, Lang.zh), 'assets/haenyeo_video/bulteok.zh.vtt');
  });

  test('VTT 읽기: 머리 · NOTE · 위치 설정은 건너뛰고 시작 · 끝 · 글만', () {
    final cues = parseVtt('WEBVTT\nNOTE 메모\n\n00:00.000 --> 00:05.000 line:12% position:50%\n첫 줄\n둘째 줄\n\r\n00:01:05.500 --> 00:01:10.000\n끝\n');
    expect(cues, hasLength(2));
    expect(cues.first.text, '첫 줄\n둘째 줄');
    expect(cues.last.start, const Duration(minutes: 1, seconds: 5, milliseconds: 500));
  });

  test('시간 → 자막: 시작은 넣고 끝은 빼요, 사이가 비면 null', () {
    const cues = [Cue(Duration.zero, Duration(seconds: 5), 'A'), Cue(Duration(seconds: 6), Duration(seconds: 10), 'B')];
    expect(captionAt(cues, Duration.zero), 'A');
    expect(captionAt(cues, const Duration(seconds: 5)), isNull);
    expect(captionAt(cues, const Duration(seconds: 9, milliseconds: 999)), 'B');
    expect(captionAt(const [], Duration.zero), isNull);
  });

  test('앱에 든 번역 자막 12개가 모두 장면 3개 × 5초 — 목소리가 2초 뒤에 시작해 자막도 2초부터', () {
    for (final id in ['bulteok', 'tewak', 'gujaengi', 'muljil']) {
      for (final lang in [Lang.en, Lang.ja, Lang.zh]) {
        final file = captionAsset('assets/haenyeo_video/$id.mp4', lang)!;
        final cues = parseVtt(File(file).readAsStringSync());
        expect(cues.map((c) => c.start.inSeconds), [2, 7, 12], reason: file);
        expect(captionAt(cues, const Duration(seconds: 7)), isNotEmpty, reason: file);
      }
    }
    final en = parseVtt(File('assets/haenyeo_video/bulteok.en.vtt').readAsStringSync());
    expect(captionAt(en, const Duration(seconds: 1)), isNull); // 목소리 나오기 전엔 자막 없음
    expect(captionAt(en, const Duration(seconds: 3)), 'Welcome! This is the bulteok.');
  });
}
