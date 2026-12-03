import 'package:flutter/foundation.dart';

import '../models/kid_trip.dart';

enum TripStatus { idle, loading, ok, error }

/// 바당이 플래너의 상태: 아직 안 물어봄 · 짜는 중 · 짬 · 오류(웹 hooks/useKidTrip).
/// 서버가 꺼져 있어도 오류 상태로만 알리고 던지지 않아요.
class KidTripController extends ChangeNotifier {
  KidTripController(this._plan);

  final Future<KidTripPlan> Function(KidTripRequest) _plan;
  TripStatus status = TripStatus.idle;
  KidTripPlan? plan;
  KidTripRequest? asked;
  int _last = 0; // 여러 번 눌렀을 때 마지막 요청의 답만 보여 줘요(늦게 온 앞의 답은 버려요)
  bool _disposed = false;

  Future<void> submit(KidTripRequest req) async {
    final id = ++_last;
    status = TripStatus.loading;
    plan = null;
    asked = req;
    _notify();
    try {
      final p = await _plan(req);
      if (id != _last) return;
      plan = p;
      status = TripStatus.ok;
    } catch (_) {
      if (id != _last) return;
      status = TripStatus.error;
    }
    _notify();
  }

  void reset() {
    _last++;
    status = TripStatus.idle;
    plan = null;
    asked = null;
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
