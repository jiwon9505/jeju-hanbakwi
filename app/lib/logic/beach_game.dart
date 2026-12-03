// 바닷가 쓰레기 줍기 게임의 규칙(웹 lib/beach-game.ts 와 같은 규칙 · 같은 배치).
// 쓰레기는 눌러서 줍고, 바다 친구(꽃게 · 구쟁기 · 불가사리)는 건드리지 않아요. 시간 제한은 없어요.
import 'dart:math' as math;

const trashKinds = ['bottle', 'bag', 'can', 'net', 'foam'];
const friendKinds = ['crab', 'shell', 'star'];

bool isTrash(String kind) => trashKinds.contains(kind);

class BeachItem {
  const BeachItem({required this.id, required this.kind, required this.x, required this.y, required this.tilt});
  final int id;
  final String kind;

  /// 모래밭 안의 위치(%) — 왼쪽 위가 0
  final double x;
  final double y;

  /// 살짝 기울기(도)
  final int tilt;
}

/// 마지막으로 누른 결과 — 화면의 한마디를 고르는 데 씁니다.
enum LastTap { none, trash, friend, done }

class RoundState {
  const RoundState({required this.items, this.picked = const [], this.mistakes = 0, this.last = LastTap.none});
  final List<BeachItem> items;
  final List<int> picked;
  final int mistakes;
  final LastTap last;

  RoundState copyWith({List<int>? picked, int? mistakes, LastTap? last}) =>
      RoundState(items: items, picked: picked ?? this.picked, mistakes: mistakes ?? this.mistakes, last: last ?? this.last);
}

/// 32비트 곱셈(자바스크립트 Math.imul). 크롬(웹)으로 돌려도 같은 값이 나오게 16비트씩 나눠 곱합니다.
int _imul(int a, int b) {
  final aHi = (a >> 16) & 0xffff, aLo = a & 0xffff;
  final bHi = (b >> 16) & 0xffff, bLo = b & 0xffff;
  return (aLo * bLo + ((((aHi * bLo) + (aLo * bHi)) & 0xffff) << 16)) & 0xffffffff;
}

/// 같은 seed 면 늘 같은 수열(웹과 같은 mulberry32). 웹과 앱의 첫 판 배치가 같아집니다.
double Function() rng(int seed) {
  var a = seed & 0xffffffff;
  return () {
    a = (a + 0x6d2b79f5) & 0xffffffff;
    var t = a;
    t = _imul(t ^ (t >> 15), t | 1);
    t = (t ^ ((t + _imul(t ^ (t >> 7), t | 61)) & 0xffffffff)) & 0xffffffff;
    return ((t ^ (t >> 14)) & 0xffffffff) / 4294967296;
  };
}

/// 물건끼리 너무 붙지 않게 하는 거리(%)
const minGap = 14.0;
const _x0 = 8.0, _x1 = 92.0, _y0 = 36.0, _y1 = 88.0;

/// 한 판 만들기: 쓰레기 trash 개 + 바다 친구 friends 개를 모래밭에 흩어 놓아요.
RoundState makeRound(int seed, {int trash = 8, int friends = 4}) {
  final r = rng(seed);
  final kinds = [
    for (var i = 0; i < trash; i++) trashKinds[i % trashKinds.length],
    for (var i = 0; i < friends; i++) friendKinds[i % friendKinds.length],
  ];
  final items = <BeachItem>[];
  for (var id = 0; id < kinds.length; id++) {
    var bestX = 50.0, bestY = 60.0, bestGap = -1.0;
    // 여러 자리를 뽑아 보고 이미 놓인 물건과 가장 멀리 떨어진 자리를 골라요
    for (var tries = 0; tries < 40; tries++) {
      final x = _x0 + r() * (_x1 - _x0);
      final y = _y0 + r() * (_y1 - _y0);
      var gap = double.infinity;
      for (final it in items) {
        final dx = it.x - x, dy = (it.y - y) * 1.3;
        gap = math.min(gap, math.sqrt(dx * dx + dy * dy));
      }
      if (gap > bestGap) {
        bestX = x;
        bestY = y;
        bestGap = gap;
      }
      if (gap >= minGap) break;
    }
    items.add(BeachItem(
      id: id,
      kind: kinds[id],
      x: _round1(bestX),
      y: _round1(bestY),
      tilt: _jsRound((r() - 0.5) * 40),
    ));
  }
  return RoundState(items: items);
}

/// 자바스크립트 Math.round 와 같게(.5 는 위로) — 웹과 같은 숫자가 나오게
int _jsRound(double v) => (v + 0.5).floor();
double _round1(double v) => _jsRound(v * 10) / 10;

int trashCount(RoundState s) => s.items.where((it) => isTrash(it.kind)).length;

bool isCleared(RoundState s) => s.picked.length == trashCount(s);

/// 물건 하나를 눌렀을 때 — 쓰레기면 줍고, 바다 친구면 '건드렸어요' 하나 더하기. 이미 주웠거나 끝난 판은 그대로
RoundState tap(RoundState s, int id) {
  final matches = s.items.where((it) => it.id == id);
  if (matches.isEmpty || isCleared(s) || s.picked.contains(id)) return s;
  if (!isTrash(matches.first.kind)) return s.copyWith(mistakes: s.mistakes + 1, last: LastTap.friend);
  final next = s.copyWith(picked: [...s.picked, id], last: LastTap.trash);
  return isCleared(next) ? next.copyWith(last: LastTap.done) : next;
}

/// 별 셋: 바다 친구를 한 번도 안 건드리면 3, 두 번까지 2, 그보다 많으면 1
int starsFor(int mistakes) => mistakes == 0 ? 3 : (mistakes <= 2 ? 2 : 1);

// ---------- 주운 뒤 효과(웹 globals.css 의 beach-burst · beach-carry · beach-bag 과 같은 시간표) ----------

/// 효과 전체 길이(ms): 0.15초 쉬고 1.5초 동안 꽃게가 봉투까지 나르기
const pickEffectMs = 1650;

/// 줍깅 봉투가 놓인 곳(모래밭의 %) — 꽃게가 여기로 쓰레기를 날라 넣어요
const bagX = 88.0, bagY = 82.0;

/// 꽃게가 나르는 모습: 효과가 시작된 지 [ms] 일 때 위치(%) · 투명도 · 크기.
/// 0~15% 나타나며 커지고, 80% 까지 봉투 위로 옆걸음, 끝에서 봉투 속으로 쏙(조금 내려가며 작아짐).
({double x, double y, double opacity, double scale}) carryAt(double ms, double x0, double y0) {
  final p = ((ms - 150) / 1500).clamp(0.0, 1.0);
  if (ms < 150) return (x: x0, y: y0, opacity: 0, scale: 0.5);
  if (p < 0.15) {
    final k = p / 0.15;
    return (x: x0 + (bagX - x0) * p / 0.8, y: y0 + (bagY - y0) * p / 0.8, opacity: k, scale: 0.5 + 0.5 * k);
  }
  if (p < 0.8) return (x: x0 + (bagX - x0) * p / 0.8, y: y0 + (bagY - y0) * p / 0.8, opacity: 1, scale: 1);
  final k = (p - 0.8) / 0.2;
  return (x: bagX, y: bagY + 4 * k, opacity: 1 - k, scale: 1 - 0.5 * k);
}

/// 봉투가 '통' 튀는 크기(가로, 세로): 쓰레기가 들어가는 1.35초부터 0.45초 동안
(double, double) bagSquashAt(double ms) {
  final p = (ms - 1350) / 450;
  if (p <= 0 || p >= 1) return (1, 1);
  if (p < 0.4) return (1 + 0.18 * p / 0.4, 1 - 0.12 * p / 0.4);
  if (p < 0.7) {
    final k = (p - 0.4) / 0.3;
    return (1.18 - 0.24 * k, 0.88 + 0.2 * k);
  }
  final k = (p - 0.7) / 0.3;
  return (0.94 + 0.06 * k, 1.08 - 0.08 * k);
}
