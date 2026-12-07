import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../logic/progress_logic.dart';
import '../logic/progress_logic.dart' as logic show seeFriend, seeWord;

/// 탐험 수첩 진행을 두는 곳. 테스트에서는 [MemoryProgressStore] 로 바꿔 끼웁니다.
abstract class ProgressStore {
  Future<String?> read();
  Future<void> write(String value);
}

/// 기기 저장소(shared_preferences). 웹의 localStorage 'kkoma-progress' 와 같은 이름 · 같은 JSON 모양을 씁니다.
class PrefsProgressStore implements ProgressStore {
  static const key = 'kkoma-progress';

  @override
  Future<String?> read() async {
    try {
      return (await SharedPreferences.getInstance()).getString(key);
    } catch (_) {
      return null; // 저장소를 못 쓰면 빈 수첩으로 시작해요
    }
  }

  @override
  Future<void> write(String value) async {
    try {
      await (await SharedPreferences.getInstance()).setString(key, value);
    } catch (_) {
      // 저장이 막혀도 이번에는 화면에 남아 있어요
    }
  }
}

class MemoryProgressStore implements ProgressStore {
  MemoryProgressStore([this.value]);
  String? value;

  @override
  Future<String?> read() async => value;

  @override
  Future<void> write(String value) async => this.value = value;
}

/// 탐험 수첩 — 미션 · 낱말 · 금어기 퀴즈 · 수첩 화면이 함께 봅니다(웹 hooks/useProgress.ts).
/// 계산은 logic/progress_logic.dart 의 순수 함수로 하고, 여기서는 들고 있다가 저장 · 알리기만 해요.
class ProgressController extends ChangeNotifier {
  ProgressController(this._store);

  final ProgressStore _store;
  Progress progress = Progress.empty;
  bool _disposed = false;

  Future<void> restore() async {
    final saved = Progress.decode(await _store.read());
    if (_disposed) return;
    // 불러오는 사이에 벌써 무언가를 찍었다면 그것을 지우지 않게, 아직 빈 수첩일 때만 저장된 것으로 바꿔요
    if (progress.isEmpty) progress = saved;
    notifyListeners();
  }

  void _update(Progress next) {
    if (identical(next, progress)) return;
    progress = next;
    _store.write(next.encode());
    notifyListeners();
  }

  void stamp(String missionId, Stamp stamp) => _update(stampMission(progress, missionId, stamp));
  void seeWord(String word) => _update(logic.seeWord(progress, word));
  void seeFriend(String id, String name) => _update(logic.seeFriend(progress, id, name));
  void reset() => _update(Progress.empty);

  /// 다른 순수 함수로 바꿀 때(관찰 사진 붙이기 · 떼기 — logic/photo_log_logic.dart)
  void apply(Progress Function(Progress) change) => _update(change(progress));

  @override
  void dispose() {
    _disposed = true;
    super.dispose();
  }
}
