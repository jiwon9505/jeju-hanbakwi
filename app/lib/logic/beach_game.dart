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
