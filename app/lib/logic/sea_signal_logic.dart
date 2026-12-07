// 오늘의 바다 신호등: 화면에 쓸 글을 만드는 순수 함수. 웹 lib/sea-signal.ts 와 같은 글 · 같은 규칙입니다.
// green 이라도 '안전'이라고 쓰지 않고 '주의해서 가능'이라고 씁니다. 값이 없으면 '정보 없음'.
import 'package:flutter/material.dart';

import '../models/lang.dart';
import '../models/server_data.dart';
import '../theme.dart';

const seaLevels = ['green', 'yellow', 'red', 'unknown'];

/// 서버를 못 불러와도 공식 링크는 보여 줘야 해서, 응답과 같은 주소를 여기에도 둡니다.
const seaFallbackLinks = [
  (key: 'sea_weather', url: 'https://www.weather.go.kr/w/ocean/forecast/sea-forecast.do'),
  (key: 'tide', url: 'https://www.khoa.go.kr/oceangrid/khoa/intro.do'),
];

const Map<Lang, Map<String, String>> signalText = {
  Lang.ko: {
    'title': '오늘의 바다 신호등',
    'level.green': '주의해서 가능', 'level.yellow': '주의', 'level.red': '물가 위험', 'level.unknown': '정보 없음',
    'advice.green': '파도가 잔잔한 편이에요. 그래도 어른과 함께, 물때를 꼭 확인해요.',
    'advice.yellow': '물에 들어가지 말고 모래사장 · 산책로에서 놀아요.',
    'advice.red': '오늘은 갯바위 · 방파제 · 물가에 가지 않아요. 실내나 멀리서 보기!',
    'advice.unknown': '지금 바다 정보를 못 불러왔어요. 출발 전에 공식 안내를 꼭 확인해요.',
    'reason.wave': '파도 높음', 'reason.wind': '바람 셈', 'reason.rain': '비 올 수 있음',
    'wave': '파도', 'wind': '바람', 'rain': '비 올 확률', 'noValue': '모름',
    'loading': '바다 정보를 불러오는 중…', 'at': '기준',
    'note': '참고용이에요. 기상특보와 현장 출입 통제가 먼저예요.',
    'link.sea_weather': '기상청 바다날씨', 'link.tide': '바다누리 물때',
  },
  Lang.en: {
    'title': "Today's sea signal",
    'level.green': 'OK with care', 'level.yellow': 'Caution', 'level.red': 'Stay off the shore', 'level.unknown': 'No data',
    'advice.green': 'Waves look calm. Still stay with an adult and check the tide.',
    'advice.yellow': "Don't go in the water. Play on the sand or the walking path.",
    'advice.red': "No rocks, breakwaters or water's edge today. Go indoors or watch from afar!",
    'advice.unknown': "We couldn't load sea data. Check the official info before you go.",
    'reason.wave': 'high waves', 'reason.wind': 'strong wind', 'reason.rain': 'rain likely',
    'wave': 'Waves', 'wind': 'Wind', 'rain': 'Rain chance', 'noValue': 'n/a',
    'loading': 'Loading sea data…', 'at': 'as of',
    'note': 'For reference only. Weather warnings and on-site closures come first.',
    'link.sea_weather': 'KMA marine weather', 'link.tide': 'KHOA tide times',
  },
  Lang.ja: {
    'title': 'きょうの海の信号',
    'level.green': '注意すればOK', 'level.yellow': '注意', 'level.red': '水辺は危険', 'level.unknown': '情報なし',
    'advice.green': '波はおだやかです。それでも大人といっしょに、潮の時刻を確かめよう。',
    'advice.yellow': '水に入らず、砂浜や遊歩道で遊ぼう。',
    'advice.red': 'きょうは岩場・防波堤・水辺に行かないよ。室内か遠くから見よう！',
    'advice.unknown': '海の情報を読みこめませんでした。出発前に公式案内を確かめてね。',
    'reason.wave': '波が高い', 'reason.wind': '風が強い', 'reason.rain': '雨のおそれ',
    'wave': '波', 'wind': '風', 'rain': '降水確率', 'noValue': '不明',
    'loading': '海の情報を読みこみ中…', 'at': '時点',
    'note': '参考用です。気象特報と現地の立入規制が優先です。',
    'link.sea_weather': '気象庁 海の天気（韓国）', 'link.tide': '潮汐情報（KHOA）',
  },
  Lang.zh: {
    'title': '今日海边信号灯',
    'level.green': '注意即可', 'level.yellow': '注意', 'level.red': '水边危险', 'level.unknown': '暂无信息',
    'advice.green': '海浪比较平静。还是要和大人一起，并确认潮汐时间。',
    'advice.yellow': '不要下水，在沙滩或步道上玩。',
    'advice.red': '今天不去礁石、防波堤和水边。去室内或远远地看！',
    'advice.unknown': '暂时无法读取海况信息。出发前请确认官方信息。',
    'reason.wave': '浪高', 'reason.wind': '风大', 'reason.rain': '可能下雨',
    'wave': '浪高', 'wind': '风速', 'rain': '降水概率', 'noValue': '未知',
    'loading': '正在读取海况…', 'at': '截至',
    'note': '仅供参考。气象特报和现场封闭管理优先。',
    'link.sea_weather': '韩国气象厅 海洋天气', 'link.tide': '潮汐时间（KHOA）',
  },
};

/// 글 하나. 없는 이름이면 이름 그대로(화면이 죽지 않게)
String sigText(Lang lang, String key) => signalText[lang]?[key] ?? key;

/// 권역 하나의 신호. 응답에 없거나(서버 오류 포함) 모르는 색이면 정보 없음으로
SeaCondition signalFor(SeaConditions? data, String region) {
  for (final i in data?.items ?? const <SeaCondition>[]) {
    if (i.region == region) return seaLevels.contains(i.level) ? i : SeaCondition(region: region, level: 'unknown');
  }
  return SeaCondition(region: region, level: 'unknown');
}

String _num(double? n, String unit, Lang lang, {int digits = 1}) {
  if (n == null) return sigText(lang, 'noValue');
  final s = n.toStringAsFixed(digits);
  return '${s.contains('.') ? s.replaceFirst(RegExp(r'\.?0+$'), '') : s}$unit';
}

/// "파도 1.5m · 바람 7.2m/s · 비 올 확률 100%" — 모르는 값은 '모름'
String measureLine(SeaCondition c, Lang lang) =>
    '${sigText(lang, 'wave')} ${_num(c.waveM, 'm', lang)} · ${sigText(lang, 'wind')} ${_num(c.windMs, 'm/s', lang)} · '
    '${sigText(lang, 'rain')} ${_num(c.rainProb?.toDouble(), '%', lang, digits: 0)}';

/// 색을 정한 까닭 "파도 높음 · 비 올 수 있음". 없으면 빈 글
String reasonLine(SeaCondition c, Lang lang) => c.reasons.map((r) => sigText(lang, 'reason.$r')).join(' · ');

/// "09:32 기준" (한국 시간 그대로 시:분). 없으면 빈 글
String fetchedLabel(String? fetchedAt, Lang lang) {
  final m = RegExp(r'T(\d{2}):(\d{2})').firstMatch(fetchedAt ?? '');
  if (m == null) return '';
  final hm = '${m[1]}:${m[2]}';
  return lang == Lang.en ? '${sigText(lang, 'at')} $hm' : '$hm ${sigText(lang, 'at')}';
}

/// 공식 링크 이름. 모르는 key 는 그대로
String linkLabel(String key, Lang lang) => signalText[lang]?['link.$key'] ?? key;

/// 신호등 점 색(토큰). 정보 없음은 회색
Color levelColor(String level) => switch (level) {
      'green' => KidColors.mint,
      'yellow' => KidColors.yellow,
      'red' => KidColors.red,
      _ => KidColors.gray,
    };
