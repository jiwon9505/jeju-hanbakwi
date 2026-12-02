import 'package:flutter/foundation.dart';

import '../logic/beach_game.dart';

/// 쓰레기 줍기 한 판의 상태. 규칙은 logic/beach_game.dart 의 순수 함수에 맡깁니다.
/// 처음 판은 씨앗 1 로 웹과 같은 배치이고, '다시 하기'부터 새 배치예요.
class BeachGameController extends ChangeNotifier {
  int _seed = 1;
  RoundState round = makeRound(1);

  /// 바다 친구를 건드릴 때마다 늘어나는 번호 — 같은 친구를 또 눌러도 '도리도리'가 처음부터 나오게
  ({int id, int n})? nope;

  int get total => trashCount(round);
  bool get done => isCleared(round);
  int get stars => starsFor(round.mistakes);

  /// 물건 하나를 눌렀을 때. 바뀐 것이 없으면 null
  LastTap? press(int id) {
    final next = tap(round, id);
    if (identical(next, round)) return null;
    round = next;
    if (next.last == LastTap.friend) nope = (id: id, n: (nope?.n ?? 0) + 1);
    notifyListeners();
    return next.last;
  }

  void again() {
    _seed++;
    round = makeRound(_seed);
    nope = null;
    notifyListeners();
  }
}
