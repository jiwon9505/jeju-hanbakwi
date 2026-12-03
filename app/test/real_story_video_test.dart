// AI 실사 영상을 못 틀 때(파일 없음 · 기기 문제) 그림 영상으로 넘어가 화면이 죽지 않는지 봅니다.
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/app_scope.dart';
import 'package:jeju_hanbakwi/models/lang.dart';
import 'package:jeju_hanbakwi/speech.dart';
import 'package:jeju_hanbakwi/widgets/real_story_video.dart';
import 'package:video_player/video_player.dart';

import 'support.dart';

/// 열자마자 실패하는 가짜 영상(플랫폼 재생기를 부르지 않아요)
class _BrokenVideo extends VideoPlayerController {
  _BrokenVideo(super.dataSource) : super.asset();

  @override
  Future<void> initialize() async => throw Exception('영상을 열 수 없어요');
}

void main() {
  testWidgets('영상을 못 틀면 그림 영상(fallback)을 보여 줘요', (tester) async {
    final content = loadContent();
    final shell = ShellController(introDone: true);
    await tester.pumpWidget(AppScope(
      content: content,
      speaker: SilentSpeaker(),
      shell: shell,
      data: ExplorerData(fakeApi()),
      child: MaterialApp(
        home: Scaffold(
          body: RealStoryVideo(
            asset: 'assets/haenyeo_video/없는파일.mp4',
            word: '불턱',
            lang: Lang.ko,
            onClose: () {},
            makeController: _BrokenVideo.new,
            fallback: const Text('그림 영상'),
          ),
        ),
      ),
    ));
    await tester.pump();
    await tester.pump();
    expect(find.text('그림 영상'), findsOneWidget);
    expect(find.text(content.ui(Lang.ko)['videoAi']), findsNothing);
  });
}
