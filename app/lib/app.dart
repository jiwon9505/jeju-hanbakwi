import 'package:flutter/material.dart';

import 'api/api_client.dart';
import 'app_scope.dart';
import 'brand.dart';
import 'models/explorer_content.dart';
import 'screens/explorer_shell.dart';
import 'screens/intro_screen.dart';
import 'speech.dart';
import 'theme.dart';

/// 앱의 뿌리. api · 문구 · 음성을 밖에서 받으므로 테스트에서 가짜를 넣을 수 있습니다.
class JejuApp extends StatefulWidget {
  const JejuApp({super.key, required this.api, required this.content, required this.speaker, this.skipIntro = false});

  final ApiClient api;
  final ExplorerContent content;
  final Speaker speaker;

  /// 시작 화면을 건너뛸지(테스트에서 탭 화면을 바로 보려고)
  final bool skipIntro;

  @override
  State<JejuApp> createState() => _JejuAppState();
}

class _JejuAppState extends State<JejuApp> {
  late final ShellController _shell = ShellController(introDone: widget.skipIntro);
  late final ExplorerData _data = ExplorerData(widget.api)..loadAll(); // 시작 화면이 떠 있는 동안 미리 불러 둡니다

  @override
  void dispose() {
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
      child: MaterialApp(
        title: '${Brand.name} - ${Brand.tagline}',
        debugShowCheckedModeBanner: false,
        theme: buildTheme(),
        home: ListenableBuilder(
          listenable: _shell,
          // 시작 화면이 걷히면 탭 화면. 살짝 겹쳐 사라지게(웹의 intro-leave 움직임 대신)
          builder: (context, _) => AnimatedSwitcher(
            duration: const Duration(milliseconds: 450),
            child: _shell.introDone ? const ExplorerShell() : const IntroScreen(),
          ),
        ),
      ),
    );
  }
}
