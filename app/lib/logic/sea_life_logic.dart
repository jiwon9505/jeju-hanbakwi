// 바닷속 친구 달력의 계산(웹 lib/sea-life.ts 와 같은 규칙).
// 숫자는 서버(DB)에 있고, 여기에는 "몇 칸을 채울지 · 동그라미를 얼마나 크게" 같은 계산만 둡니다.
import 'dart:math' as math;

import '../models/server_data.dart';

const seasons = ['spring', 'summer', 'autumn', 'winter'];

/// 화면에서 고르는 보기: 수산 생물 · 물고기 · 해조류.
/// 서버 자료의 분류는 둘(benthos · seaweed)뿐이고, 물고기는 저서동물(benthos) 줄에 붙어 옵니다.
const seaViews = ['benthos', 'fish', 'seaweed'];

/// 조사가 이보다 적으면 숫자가 들쭉날쭉하니 "조사가 적어요" 표시를 붙입니다.
const fewSamples = 10;

SeaLifeStat? cellFor(List<SeaLifeStat> items, String taxon, String region, String season) {
  for (final c in items) {
    if (c.taxon == taxon && c.region == region && c.season == season) return c;
  }
  return null;
}

/// 한 분류 안에서 가장 큰 생물량 — 칸끼리 견줄 기준. 값이 하나도 없으면 0
double maxBiomass(List<SeaLifeStat> items, String taxon) =>
    items.where((c) => c.taxon == taxon).fold(0.0, (m, c) => math.max(m, c.biomass ?? 0));

/// 0~max 사이 값을 1~5 칸으로. 값이 없으면 0칸
int levelOf(double? value, double max) {
  if (value == null || max <= 0) return 0;
  return ((value / max) * 5).ceil().clamp(1, 5);
}

/// 한눈에 보기 동그라미 지름. 넓이가 값에 비례하도록 제곱근을 씁니다.
double bubbleSize(double? value, double max, {double min = 14, double maxPx = 46}) {
  if (value == null || max <= 0) return 0;
  return (min + (maxPx - min) * math.sqrt(math.min(value, max) / max)).roundToDouble();
}

/// [2015, 2018, 2021] → "2015–2021", [2020] → "2020"
String yearRange(List<int> years) {
  if (years.isEmpty) return '';
  final lo = years.reduce(math.min);
  final hi = years.reduce(math.max);
  return lo == hi ? '$lo' : '$lo–$hi';
}

/// 1234.5 → "1,235" (소수점 없이, 세 자리마다 쉼표 — 네 언어 모두 같은 모양)
String roundNumber(double value) {
  final digits = value.round().abs().toString();
  final out = StringBuffer(value.round() < 0 ? '-' : '');
  for (var i = 0; i < digits.length; i++) {
    if (i > 0 && (digits.length - i) % 3 == 0) out.write(',');
    out.write(digits[i]);
  }
  return out.toString();
}

/// "수협 위판 {days}일 · {count}종" 같은 틀에 숫자를 넣어요. 값이 없으면 빈 글자.
String fishMeta(String template, int? days, int? count) {
  if (days == null || count == null) return '';
  return template.replaceFirst('{days}', '$days').replaceFirst('{count}', '$count');
}

/// 이 보기가 읽을 서버 자료의 분류. 물고기는 저서동물 줄에 있어요.
String viewTaxon(String view) => view == 'fish' ? 'benthos' : view;

/// 이 보기에서 이 칸에 그릴 자료가 있는지. 물고기는 위판 기록이 있어야 해요.
bool hasViewData(SeaLifeStat? cell, String view) {
  if (cell == null) return false;
  return view == 'fish' ? cell.fishCount != null && cell.fishSpecies.isNotEmpty : true;
}

/// 한눈에 보기 동그라미에 쓸 값 — 수산 생물 · 해조류: 크기 = 생물량, 숫자 = 출현종 수 / 물고기: 둘 다 물고기 종 수
({double? size, int? label}) glanceValue(SeaLifeStat? cell, String view) {
  if (!hasViewData(cell, view)) return (size: null, label: null);
  if (view == 'fish') return (size: cell!.fishCount!.toDouble(), label: cell.fishCount);
  return (size: cell!.biomass, label: cell.speciesCount);
}

/// 한 보기 안에서 동그라미 크기의 기준(가장 큰 값)
double glanceMax(List<SeaLifeStat> items, String view) {
  final taxon = viewTaxon(view);
  return items.where((c) => c.taxon == taxon).fold(0.0, (m, c) => math.max(m, glanceValue(c, view).size ?? 0));
}
