// 해녀 삼춘 AI 영상의 번역 자막(웹 e64793a 의 {id}.{en,ja,zh}.vtt). 한국어 자막은 영상에 박혀 있어 한국어 화면은 자막 없음.
// WebVTT 파일에서 '시작 --> 끝' 과 글만 읽어, 지금 시간에 맞는 자막을 고릅니다. 화면 없이 테스트해요.
import '../models/lang.dart';

class Cue {
  const Cue(this.start, this.end, this.text);
  final Duration start;
  final Duration end;
  final String text;
}

/// 영상 파일 경로 + 화면 언어 → 자막 파일 경로. 한국어는 null(영상에 박혀 있어요)
/// 예) assets/haenyeo_video/bulteok.mp4 + en → assets/haenyeo_video/bulteok.en.vtt
String? captionAsset(String videoAsset, Lang lang) {
  if (lang == Lang.ko || !videoAsset.endsWith('.mp4')) return null;
  return '${videoAsset.substring(0, videoAsset.length - 4)}.${lang.name}.vtt';
}

final _timing = RegExp(r'^((?:\d+:)?\d{1,2}:\d{2}\.\d{3})\s+-->\s+((?:\d+:)?\d{1,2}:\d{2}\.\d{3})');

/// '01:02.500' · '00:01:02.500' → Duration
Duration _time(String s) {
  final parts = s.split(':');
  final sec = double.parse(parts.last);
  final min = int.parse(parts[parts.length - 2]);
  final hour = parts.length > 2 ? int.parse(parts[0]) : 0;
  return Duration(hours: hour, minutes: min, milliseconds: (sec * 1000).round());
}

/// WebVTT 글 → 자막 목록. 머리(WEBVTT) · NOTE · 위치 설정(line: 등)은 건너뛰고, 여러 줄 글은 줄바꿈으로 이어요
List<Cue> parseVtt(String text) {
  final cues = <Cue>[];
  final lines = text.replaceAll('\r\n', '\n').split('\n');
  for (var i = 0; i < lines.length; i++) {
    final m = _timing.firstMatch(lines[i].trim());
    if (m == null) continue;
    final body = <String>[];
    while (i + 1 < lines.length && lines[i + 1].trim().isNotEmpty) {
      body.add(lines[++i].trim());
    }
    if (body.isNotEmpty) cues.add(Cue(_time(m.group(1)!), _time(m.group(2)!), body.join('\n')));
  }
  return cues;
}

/// 지금 시간의 자막(시작은 넣고 끝은 빼요). 없으면 null
String? captionAt(List<Cue> cues, Duration now) {
  for (final c in cues) {
    if (now >= c.start && now < c.end) return c.text;
  }
  return null;
}
