import 'package:flutter/material.dart';

import 'api/api_client.dart';
import 'app_scope.dart';
import 'controllers/age_controller.dart';
import 'controllers/bgm_controller.dart';
import 'controllers/photo_controller.dart';
import 'controllers/progress_controller.dart';
import 'brand.dart';
import 'models/explorer_content.dart';
import 'models/lang.dart';
import 'screens/explorer_shell.dart';
import 'screens/intro_screen.dart';
import 'speech.dart';
import 'theme.dart';

/// 앱의 뿌리. api · 문구 · 음성을 밖에서 받으므로 테스트에서 가짜를 넣을 수 있습니다.
class JejuApp extends StatefulWidget {
  const JejuApp({super.key, required this.api, required this.content, required this.speaker, this.skipIntro = false, this.ageStore, this.progressStore, this.photoStore, this.photoPicker, this.bgmPlayer});

  final ApiClient api;
  final ExplorerContent content;
  final Speaker speaker;

  /// 시작 화면을 건너뛸지(테스트에서 탭 화면을 바로 보려고)
  final bool skipIntro;

  /// 나이대를 둘 곳(없으면 기기 저장소). 테스트에서 메모리 저장소를 넣습니다
  final AgeStore? ageStore;

  /// 탐험 수첩을 둘 곳(없으면 기기 저장소). 테스트에서 메모리 저장소를 넣습니다
  final ProgressStore? progressStore;

  /// 관찰 사진을 둘 곳 · 받아올 곳(없으면 기기 파일 · image_picker). 테스트에서 가짜를 넣습니다
  final PhotoStore? photoStore;
  final PhotoPicker? photoPicker;

  /// 배경음악 재생기(없으면 audioplayers). 테스트에서 가짜를 넣습니다
  final BgmPlayer? bgmPlayer;

  @override
  State<JejuApp> createState() => _JejuAppState();
}

class _JejuAppState extends State<JejuApp> {
  late final ShellController _shell = ShellController(introDone: widget.skipIntro);
  late final BgmController _bgm = BgmController(player: widget.bgmPlayer);
  late final ExplorerData _data = ExplorerData(widget.api,
      ageStore: widget.ageStore, progressStore: widget.progressStore, photoStore: widget.photoStore, photoPicker: widget.photoPicker)..loadAll(); // 시작 화면이 떠 있는 동안 미리 불러 둡니다

  // 언어마다 글꼴이 달라 테마도 언어마다 하나씩. 탭을 바꿀 때마다 새로 만들지 않게 모아 둡니다.
  final Map<Lang, ThemeData> _themes = {};

  @override
  void dispose() {
    _bgm.dispose();
    _data.dispose();
    _shell.dispose();
    widget.speaker.stop();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AppScope(
      content: widget.content,
      data: _data,
      speaker: widget.speaker,
      shell: _shell,
      bgm: _bgm,
      child: ListenableBuilder(
        listenable: _shell,
        builder: (context, _) => MaterialApp(
          title: '${Brand.name} - ${Brand.tagline}',
          debugShowCheckedModeBanner: false,
          theme: _themes.putIfAbsent(_shell.lang, () => buildTheme(_shell.lang)),
          // 시작 화면이 걷히면 탭 화면. 살짝 겹쳐 사라지게(웹의 intro-leave 움직임 대신)
          home: AnimatedSwitcher(
            duration: const Duration(milliseconds: 450),
            child: _shell.introDone ? const ExplorerShell() : const IntroScreen(),
          ),
        ),
      ),
    );
  }
}
