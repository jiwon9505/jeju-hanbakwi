// 해녀 삼춘 '그림 영상'의 시간 계산(웹 lib/story-timeline.ts 와 같은 규칙).
// 영상은 몇 개의 컷(장면)으로 나뉘고, 컷마다 길이(ms)가 있습니다.

/// 컷 하나의 기본 길이. 자막 한 줄을 천천히 읽을 시간입니다.
const shotMs = 6500;

/// 컷 수만큼 같은 길이를 채운 목록
List<int> evenShots(int count, {int ms = shotMs}) => List.filled(count < 0 ? 0 : count, ms);

int totalMs(List<int> shots) => shots.fold(0, (sum, ms) => sum + ms);

/// index 번째 컷이 시작하는 시각
int shotStart(List<int> shots, int index) => totalMs(shots.sublist(0, index.clamp(0, shots.length)));

/// elapsed 시각에 보이는 컷. 끝난 뒤에도 마지막 컷을 보여 줍니다.
int shotAt(List<int> shots, int elapsed) {
  if (shots.isEmpty) return 0;
  var start = 0;
  for (var i = 0; i < shots.length; i++) {
    start += shots[i];
    if (elapsed < start) return i;
  }
  return shots.length - 1;
}

/// 0 ~ 1 사이 진행 정도(진행 막대 길이)
double progressOf(List<int> shots, int elapsed) {
  final total = totalMs(shots);
  if (total <= 0) return 0;
  return (elapsed / total).clamp(0.0, 1.0);
}

/// 시간이 delta 만큼 흘렀을 때 새 시각과 끝났는지
({int elapsed, bool ended}) advance(List<int> shots, int elapsed, int delta) {
  final total = totalMs(shots);
  final next = (elapsed < 0 ? 0 : elapsed) + (delta < 0 ? 0 : delta);
  return next >= total ? (elapsed: total, ended: true) : (elapsed: next, ended: false);
}

/// 앞(+1) · 뒤(-1) 컷으로 건너뛴 시각. 컷의 처음으로만 옮겨서 그림과 자막이 어긋나지 않게 합니다.
/// 뒤로 갈 때 지금 컷을 1초 넘게 봤으면 지금 컷의 처음으로 돌아갑니다.
int stepShot(List<int> shots, int elapsed, int dir) {
  final now = shotAt(shots, elapsed);
  if (dir == 1) return shotStart(shots, (now + 1).clamp(0, shots.length - 1));
  final intoShot = elapsed - shotStart(shots, now);
  return shotStart(shots, intoShot > 1000 ? now : (now - 1).clamp(0, shots.length));
}

/// 12500 → "0:12"
String formatClock(int ms) {
  final sec = (ms < 0 ? 0 : ms) ~/ 1000;
  return '${sec ~/ 60}:${(sec % 60).toString().padLeft(2, '0')}';
}
