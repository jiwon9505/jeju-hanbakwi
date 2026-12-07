import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../logic/mission_logic.dart';

/// 고른 나이대를 기기에 두는 곳. 테스트에서는 [MemoryAgeStore] 로 바꿔 끼웁니다.
abstract class AgeStore {
  Future<String?> read();
  Future<void> write(String age);
}

/// 기기 저장소(shared_preferences). 웹의 localStorage 'kkoma-age' 와 같은 이름을 씁니다.
class PrefsAgeStore implements AgeStore {
  static const key = 'kkoma-age';

  @override
  Future<String?> read() async {
    try {
      return (await SharedPreferences.getInstance()).getString(key);
    } catch (_) {
      return null; // 저장소를 못 쓰면 처음 온 것처럼(한 번 물어봐요)
    }
  }

  @override
  Future<void> write(String age) async {
    try {
      await (await SharedPreferences.getInstance()).setString(key, age);
    } catch (_) {
      // 저장이 막혀도 이번에는 고른 나이대로 보여 줘요
    }
  }
}

class MemoryAgeStore implements AgeStore {
  MemoryAgeStore([this.value]);
  String? value;

  @override
  Future<String?> read() async => value;

  @override
  Future<void> write(String age) async => value = age;
}

/// 나이대: 저장된 값이 없으면 처음 한 번 고르는 창(asking)을 띄우고, 고르면 기기에 저장합니다.
/// 웹 hooks/useAge.ts 와 같은 역할. [onChanged] 로 미션을 다시 불러옵니다.
class AgeController extends ChangeNotifier {
  AgeController(this._store, {this.onChanged});

  final AgeStore _store;
  final void Function(String age)? onChanged;
  String? age;
  bool asking = false;
  bool _disposed = false;

  Future<void> restore() async {
    final saved = parseAge(await _store.read());
    if (_disposed) return;
    if (saved != null) {
      age = saved;
      onChanged?.call(saved);
    } else {
      asking = true;
    }
    notifyListeners();
  }

  void choose(String next) {
    if (parseAge(next) == null) return;
    _store.write(next);
    final changed = next != age;
    age = next;
    asking = false;
    notifyListeners();
    if (changed) onChanged?.call(next);
  }

  void open() {
    asking = true;
    notifyListeners();
  }

  void close() {
    asking = false;
    notifyListeners();
  }

  @override
  void dispose() {
    _disposed = true;
    super.dispose();
  }
}
