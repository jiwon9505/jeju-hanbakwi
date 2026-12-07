import 'package:flutter/material.dart';

import 'api/api_client.dart';
import 'controllers/kid_trip_controller.dart';
import 'controllers/load_controller.dart';
import 'models/explorer_content.dart';
import 'models/lang.dart';
import 'models/server_data.dart';
import 'speech.dart';

/// 탭 이동 · 시작 화면 · 고른 언어를 맡는 작은 컨트롤러.
class ShellController extends ChangeNotifier {
  ShellController({this.introDone = false});

  bool introDone;
  int tab = 0;
  Lang lang = Lang.ko;

  void startExploring() {
    introDone = true;
    notifyListeners();
  }

  void goTab(int index) {
    tab = index;
    notifyListeners();
  }

  void setLang(Lang next) {
    lang = next;
    notifyListeners();
  }

  /// 바당이의 허니팁 칸(약속 · 안내 맨 끝). 떠 있는 '허니-팁!' 단추가 이 자리로 데려가요.
  final honeyTipKey = GlobalKey(debugLabel: 'honeyTip');

  /// 허니팁 칸이 지금 화면에 보이는지(보이는 동안엔 떠 있는 단추를 숨겨 가리지 않게 — 웹 HoneyTipFab 과 같음)
  bool honeyTipOnScreen = false;

  void setHoneyTipOnScreen(bool on) {
    if (on == honeyTipOnScreen) return;
    honeyTipOnScreen = on;
    notifyListeners();
  }
}

/// 서버에서 받는 자료 세 가지(앱을 켤 때 한 번 부르고, 오류면 화면의 '다시 불러오기'로 다시 부릅니다)와
/// 누를 때만 부르는 바당이 플래너.
class ExplorerData {
  ExplorerData(ApiClient api)
      : coastSpots = LoadController(api.getCoastSpots),
        seaLife = LoadController(api.getSeaLife),
        closedSeasons = LoadController(api.getClosedSeasons),
        seaConditions = LoadController(api.getSeaConditions),
        kidTrip = KidTripController(api.planKidTrip);

  final LoadController<List<CoastSpot>> coastSpots;
  final LoadController<List<SeaLifeStat>> seaLife;
  final LoadController<ClosedSeasonList> closedSeasons;

  /// 오늘의 바다 신호등 — 실패하면 화면이 '정보 없음 — 공식 안내 확인'으로 바뀝니다(안전하다고 넘겨짚지 않음)
  final LoadController<SeaConditions> seaConditions;

  /// 바당이 플래너 — 대화창을 닫았다 열어도 짜 둔 일정이 남게 여기 둡니다
  final KidTripController kidTrip;

  void loadAll() {
    coastSpots.load();
    seaLife.load();
    closedSeasons.load();
    seaConditions.load();
  }

  void dispose() {
    coastSpots.dispose();
    seaLife.dispose();
    closedSeasons.dispose();
    seaConditions.dispose();
    kidTrip.dispose();
  }
}

/// 화면 어디서든 문구 · 서버 자료 · 음성 · 탭 이동을 꺼내 쓰는 통로.
class AppScope extends InheritedWidget {
  const AppScope({
    super.key,
    required this.content,
    required this.data,
    required this.speaker,
    required this.shell,
    required super.child,
  });

  final ExplorerContent content;
  final ExplorerData data;
  final Speaker speaker;
  final ShellController shell;

  static AppScope of(BuildContext context) {
    final scope = context.dependOnInheritedWidgetOfExactType<AppScope>();
    assert(scope != null, 'AppScope 가 위젯 트리 위에 없어요.');
    return scope!;
  }

  @override
  bool updateShouldNotify(AppScope old) =>
      content != old.content || data != old.data || speaker != old.speaker || shell != old.shell;
}
