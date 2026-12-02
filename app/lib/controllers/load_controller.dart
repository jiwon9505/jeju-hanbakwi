import 'package:flutter/foundation.dart';

enum LoadStatus { loading, ok, error }

/// 서버에서 자료를 한 번 불러와 상태(불러오는 중 · 됨 · 오류)와 함께 들고 있습니다. 웹의 hooks/useFetched 와 같은 역할.
/// 서버가 꺼져 있어도 앱이 죽지 않게, 오류는 상태로만 알리고 던지지 않습니다.
class LoadController<T> extends ChangeNotifier {
  LoadController(this._fetch);

  final Future<T> Function() _fetch;
  LoadStatus status = LoadStatus.loading;
  T? value;
  bool _disposed = false;
  int _request = 0;

  Future<void> load() async {
    final my = ++_request; // 다시 불러오기를 여러 번 눌러도 마지막 응답만 씁니다
    status = LoadStatus.loading;
    _notify();
    try {
      final v = await _fetch();
      if (my != _request) return;
      value = v;
      status = LoadStatus.ok;
    } catch (_) {
      if (my != _request) return;
      status = LoadStatus.error;
    }
    _notify();
  }

  void _notify() {
    if (!_disposed) notifyListeners();
  }

  @override
  void dispose() {
    _disposed = true;
    super.dispose();
  }
}
