import 'dart:async';

import 'package:flutter/foundation.dart';

import '../logic/story_timeline.dart';

/// 해녀 삼춘 그림 영상의 재생 상태(웹 hooks/useStoryPlayer 와 같은 동작). 시간 계산은 logic/story_timeline.dart.
/// 0.1초마다 시계를 읽습니다. 테스트는 [tick] 을 직접 불러 시간을 흘립니다.
class StoryPlayerController extends ChangeNotifier {
  StoryPlayerController(this.shots, {bool autoStart = true}) {
    if (autoStart) play(); // 영상 보기 단추를 누르고 열리므로 바로 재생
  }

  final List<int> shots;
  int elapsed = 0;
  bool playing = false;
  Timer? _timer;
  DateTime _last = DateTime.now();

  /// 장면을 건너뛸 때마다 늘어나는 번호(같은 컷으로 돌아가도 자막을 다시 읽게)
  int seek = 0;

  int get total => totalMs(shots);
  bool get ended => elapsed >= total;
  int get shot => shotAt(shots, elapsed);
  double get progress => progressOf(shots, elapsed);

  void play() {
    playing = true;
    _last = DateTime.now();
    _timer?.cancel();
    _timer = Timer.periodic(const Duration(milliseconds: 100), (_) {
      final now = DateTime.now();
      tick(now.difference(_last).inMilliseconds);
      _last = now;
    });
    notifyListeners();
  }

  void pause() {
    playing = false;
    _timer?.cancel();
    _timer = null;
    notifyListeners();
  }

  /// 시간이 delta(ms) 만큼 흘렀을 때
  void tick(int delta) {
    if (!playing) return;
    final next = advance(shots, elapsed, delta);
    elapsed = next.elapsed;
    if (next.ended) {
      pause();
    } else {
      notifyListeners();
    }
  }

  void _setElapsed(int ms) {
    elapsed = ms;
    seek++;
  }

  /// 재생 ↔ 일시정지. 끝난 뒤에 누르면 처음부터
  void toggle() {
    if (ended) {
      _setElapsed(0);
      play();
    } else if (playing) {
      pause();
    } else {
      play();
    }
  }

  void restart() {
    _setElapsed(0);
    play();
  }

  void step(int dir) {
    _setElapsed(stepShot(shots, elapsed.clamp(0, total - 1), dir));
    notifyListeners();
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }
}
