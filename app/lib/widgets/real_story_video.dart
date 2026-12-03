// 해녀 삼춘 이야기 AI 실사 영상(웹 RealStoryVideo). 자막과 'AI 생성 영상' 표시는 영상 안에 이미 박혀 있고,
// 아래에 글로도 한 번 더 밝혀요(AI 영상 · 제주어 대사 확인 · 과제 목적 외 사용 제한).
// 영상을 못 틀면(파일 없음 · 기기가 영상 재생을 못 함) [fallback](그림 영상)으로 바꿔 화면이 죽지 않게 합니다.
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:video_player/video_player.dart';

import '../app_scope.dart';
import '../logic/video_caption.dart';
import '../models/lang.dart';
import '../theme.dart';

class RealStoryVideo extends StatefulWidget {
  const RealStoryVideo({
    super.key,
    required this.asset,
    required this.word,
    required this.lang,
    required this.onClose,
    required this.fallback,
    this.makeController = VideoPlayerController.asset,
  });

  final String asset; // 앱 안 mp4 경로(content.json 의 realStoryVideos)
  final String word;
  final Lang lang;
  final VoidCallback onClose;
  final Widget fallback;

  /// 영상 재생기 만들기 — 테스트에서는 못 트는 가짜를 넣어 그림 영상으로 넘어가는지 봅니다
  final VideoPlayerController Function(String asset) makeController;

  @override
  State<RealStoryVideo> createState() => _RealStoryVideoState();
}

class _RealStoryVideoState extends State<RealStoryVideo> {
  late final VideoPlayerController _video = widget.makeController(widget.asset);
  bool _ready = false;
  bool _failed = false;
  List<Cue> _cues = const []; // 번역 자막(한국어 화면 · 파일이 없으면 비어 있어요)

  @override
  void initState() {
    super.initState();
    _loadCaptions();
    _video.addListener(_onChange);
    _video.initialize().then((_) {
      if (mounted) setState(() => _ready = true);
    }).catchError((Object _) {
      if (mounted) setState(() => _failed = true);
    });
  }

  @override
  void didUpdateWidget(RealStoryVideo old) {
    super.didUpdateWidget(old);
    if (old.lang != widget.lang) _loadCaptions(); // 영상을 보다가 화면 언어를 바꿔도 그 언어 자막으로
  }

  /// 화면 언어의 번역 자막 파일을 읽어요. 못 읽으면 자막 없이(영상은 그대로)
  Future<void> _loadCaptions() async {
    final lang = widget.lang;
    final file = captionAsset(widget.asset, lang);
    var cues = const <Cue>[];
    if (file != null) {
      try {
        cues = parseVtt(await rootBundle.loadString(file));
      } catch (_) {}
    }
    if (mounted && widget.lang == lang) setState(() => _cues = cues);
  }

  void _onChange() {
    if (!mounted) return;
    if (_video.value.hasError) {
      setState(() => _failed = true);
    } else {
      setState(() {}); // 재생 · 멈춤 단추 모양을 바꿔요
    }
  }

  @override
  void dispose() {
    _video.removeListener(_onChange);
    _video.dispose();
    super.dispose();
  }

  void _toggle() {
    final v = _video.value;
    if (v.isPlaying) {
      _video.pause();
    } else {
      // 끝까지 봤으면 처음부터
      if (v.duration > Duration.zero && v.position >= v.duration) _video.seekTo(Duration.zero);
      _video.play();
    }
  }

  /// 번역 자막을 영상 위쪽에 겹쳐요 — 아래의 박힌 한국어 자막 · 왼쪽 위 AI 표시를 피해 세로 12%, 가운데, 폭 92%(웹 VTT 위치와 같음)
  Widget _withCaption(Widget video) {
    final text = captionAt(_cues, _video.value.position);
    if (text == null) return video;
    return LayoutBuilder(
      builder: (context, box) => Stack(children: [
        Positioned.fill(child: video),
        Positioned(
          top: box.maxHeight * 0.12,
          left: box.maxWidth * 0.04,
          width: box.maxWidth * 0.92,
          child: Center(
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
              decoration: BoxDecoration(color: Colors.black.withValues(alpha: 0.6), borderRadius: BorderRadius.circular(6)),
              child: Text(text, textAlign: TextAlign.center, style: const TextStyle(fontSize: 14, height: 1.3, color: Colors.white)),
            ),
          ),
        ),
      ]),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (_failed) return widget.fallback;
    final t = AppScope.of(context).content.ui(widget.lang);
    final muted = TextStyle(fontSize: 12, height: 1.4, color: KidColors.ink.withValues(alpha: 0.6));
    final playing = _video.value.isPlaying;
    return Semantics(
      label: '${widget.word} — ${t['videoLabel']}',
      child: Container(
        padding: const EdgeInsets.all(10),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: KidColors.ink, width: 2),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              children: [
                Expanded(child: Text(t['videoLabel'], style: TextStyle(fontSize: 14, color: KidColors.ink.withValues(alpha: 0.7)))),
                IconButton.outlined(tooltip: t['videoClose'], onPressed: widget.onClose, icon: const Icon(Icons.close, size: 18)),
              ],
            ),
            const SizedBox(height: 6),
            ClipRRect(
              borderRadius: BorderRadius.circular(12),
              child: Container(
                color: KidColors.ink,
                child: AspectRatio(
                  aspectRatio: _ready ? _video.value.aspectRatio : 16 / 9,
                  // 불러오는 동안은 멈춘 글(계속 도는 표시는 테스트의 pumpAndSettle 을 막아요)
                  child: _ready
                      ? GestureDetector(onTap: _toggle, child: _withCaption(VideoPlayer(_video)))
                      : const Center(child: Text('🎬 …', style: TextStyle(fontSize: 22, color: Colors.white))),
                ),
              ),
            ),
            if (_ready) ...[
              VideoProgressIndicator(_video, allowScrubbing: true, colors: const VideoProgressColors(playedColor: KidColors.orange)),
              const SizedBox(height: 6),
              Align(
                alignment: Alignment.centerLeft,
                child: IconButton.filled(
                  tooltip: playing ? t['videoPause'] : t['videoPlay'],
                  style: IconButton.styleFrom(backgroundColor: KidColors.yellow, foregroundColor: KidColors.ink),
                  onPressed: _toggle,
                  icon: Icon(playing ? Icons.pause : Icons.play_arrow),
                ),
              ),
            ],
            const SizedBox(height: 6),
            for (final key in const ['videoAi', 'videoJejueo', 'aiUse']) Text(t[key], style: muted),
          ],
        ),
      ),
    );
  }
}
