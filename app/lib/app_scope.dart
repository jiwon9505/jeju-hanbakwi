import 'package:flutter/material.dart';

import 'api/api_client.dart';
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
}

/// 서버에서 받는 자료 세 가지. 앱을 켤 때 한 번 부르고, 오류면 화면의 '다시 불러오기'로 다시 부릅니다.
class ExplorerData {
  ExplorerData(ApiClient api)
      : coastSpots = LoadController(api.getCoastSpots),
        seaLife = LoadController(api.getSeaLife),
        closedSeasons = LoadController(api.getClosedSeasons);

  final LoadController<List<CoastSpot>> coastSpots;
  final LoadController<List<SeaLifeStat>> seaLife;
  final LoadController<ClosedSeasonList> closedSeasons;

  void loadAll() {
    coastSpots.load();
    seaLife.load();
    closedSeasons.load();
  }

  void dispose() {
    coastSpots.dispose();
    seaLife.dispose();
    closedSeasons.dispose();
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
