// 해녀 삼춘 그림 영상 플레이어(웹 StoryPlayer) — 그림 + 자막 + 재생 단추.
// 동영상 파일 없이 컷마다 그림(웹에서 옮겨 온 story_*.svg)을 바꿉니다.
// 웹은 그림 속 사람 · 불꽃이 CSS 로 움직이지만, 앱은 컷이 바뀔 때 살짝 겹쳐 넘어가는 것으로 대신합니다.
import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../controllers/story_player_controller.dart';
import '../logic/story_timeline.dart';
import '../models/explorer_content.dart';
import '../models/lang.dart';
import '../theme.dart';
import 'kid_ui.dart';

class StoryPlayer extends StatefulWidget {
  const StoryPlayer({super.key, required this.id, required this.word, required this.lang, required this.onClose, this.autoStart = true});

  final String id;
  final String word;
  final Lang lang;
  final VoidCallback onClose;

  /// 열자마자 재생할지(테스트에서는 멈춘 채로 엽니다)
  final bool autoStart;

  @override
  State<StoryPlayer> createState() => _StoryPlayerState();
}

class _StoryPlayerState extends State<StoryPlayer> {
  // initState · dispose 에서도 쓰려고 한 번 꺼내 둡니다(그때는 AppScope.of 를 부를 수 없어서).
  late final AppScope _scope = context.getInheritedWidgetOfExactType<AppScope>()!;
  late StoryPlayerController _player;
  bool _readAloud = false;
  String? _lastRead; // 같은 컷의 자막을 두 번 읽지 않게

  @override
  void initState() {
    super.initState();
    _player = _makePlayer();
  }

  StoryPlayerController _makePlayer() {
    // 컷 수 = 자막 줄 수 (한국어 자막 기준, 웹과 같음)
    final count = _scope.content.storyCaptions(widget.id, Lang.ko).length;
    return StoryPlayerController(evenShots(count), autoStart: widget.autoStart)..addListener(_onTick);
  }

  void _onTick() {
    if (!mounted) return;
    setState(() {});
    _readCaption();
  }

  /// 자막 읽어 주기: 컷이 바뀔 때마다 그 컷의 자막을 읽고, 멈추면 그칩니다.
  void _readCaption() {
    final scope = _scope;
    if (!_readAloud || !_player.playing) return;
    final key = '${_player.shot}-${_player.seek}-${widget.lang.name}';
    if (key == _lastRead) return;
    _lastRead = key;
    final caption = scope.content.storyCaptions(widget.id, widget.lang)[_player.shot];
    // 이야기 읽어 주기는 꾸미지 않은 높이로 조금 천천히 — 동화 들려주듯
    scope.speaker.speak(caption, lang: widget.lang, voice: const Voice(pitch: 1.0, rate: 0.9));
  }

  @override
  void dispose() {
    _scope.speaker.stop();
    _player.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final t = scope.content.ui(widget.lang);
    final captions = scope.content.storyCaptions(widget.id, widget.lang);
    final shot = _player.shot.clamp(0, captions.length - 1);
    final p = _player;
    return KidBox(
      radius: 16,
      padding: const EdgeInsets.all(10),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              Expanded(child: Text(t['videoLabel'], style: TextStyle(fontSize: 14, color: KidColors.muted))),
              _round(Icons.close, t['videoClose'], widget.onClose),
            ],
          ),
          const SizedBox(height: 8),
          // 그림 — 눌러도 재생 · 일시정지
          GestureDetector(
            onTap: p.toggle,
            child: Container(
              clipBehavior: Clip.antiAlias,
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: KidColors.ink, width: 2),
              ),
              child: AspectRatio(
                aspectRatio: 320 / 180,
                child: AnimatedSwitcher(
                  duration: const Duration(milliseconds: 350),
                  child: KidArt('story_${widget.id}_$shot', key: ValueKey('${widget.id}_$shot')),
                ),
              ),
            ),
          ),
          const SizedBox(height: 8),
          // 자막 — 그림에 보이는 것을 말하므로 화면 읽기 프로그램에도 장면 설명이 됩니다
          Semantics(
            liveRegion: true,
            child: Container(
              constraints: const BoxConstraints(minHeight: 56),
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              decoration: BoxDecoration(color: KidColors.ink, borderRadius: BorderRadius.circular(10)),
              child: Text(captions[shot], style: const TextStyle(color: Colors.white, fontSize: 16, height: 1.4)),
            ),
          ),
          const SizedBox(height: 8),
          Row(
            children: [
              Expanded(
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(KidRadius.pill),
                  child: LinearProgressIndicator(
                    value: p.progress,
                    minHeight: 10,
                    color: KidColors.orange,
                    backgroundColor: KidColors.sky,
                  ),
                ),
              ),
              const SizedBox(width: 8),
              Text(
                '${t['videoShot']} ${shot + 1}/${captions.length} · ${formatClock(p.elapsed)}/${formatClock(p.total)}',
                style: TextStyle(fontSize: 12, color: KidColors.muted, fontFeatures: const [FontFeature.tabularFigures()]),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Wrap(
            spacing: 6,
            children: [
              _round(Icons.skip_previous, t['videoPrev'], () => p.step(-1)),
              _round(
                p.playing ? Icons.pause : (p.ended ? Icons.replay : Icons.play_arrow),
                p.playing ? t['videoPause'] : (p.ended ? t['videoReplay'] : t['videoPlay']),
                p.toggle,
                filled: KidColors.orange,
              ),
              _round(Icons.skip_next, t['videoNext'], () => p.step(1)),
              _round(Icons.replay, t['videoReplay'], p.restart),
              _round(
                _readAloud ? Icons.volume_up : Icons.volume_off,
                t['videoReadAloud'],
                () => setState(() {
                  _readAloud = !_readAloud;
                  _lastRead = null;
                  if (_readAloud) {
                    _readCaption();
                  } else {
                    scope.speaker.stop();
                  }
                }),
                filled: _readAloud ? KidColors.yellow : null,
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _round(IconData icon, String label, VoidCallback onTap, {Color? filled}) {
    final dark = filled == KidColors.orange;
    return Tooltip(
      message: label,
      child: Semantics(
        button: true,
        label: label,
        child: GestureDetector(
          onTap: onTap,
          child: Container(
            width: 42,
            height: 42,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: filled ?? Colors.white,
              border: Border.all(color: KidColors.ink, width: 2),
            ),
            child: Icon(icon, size: 20, color: dark ? Colors.white : KidColors.ink),
          ),
        ),
      ),
    );
  }
}
